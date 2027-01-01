import type { FlashListRef } from '@shopify/flash-list';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { type RefObject, useCallback, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { DEFAULT_PAGE_NUMBER } from '@/constants/pagination';
import { mapAdminError } from '@/features/admin/shared';
import { useDebounce } from '@/hooks/useDebounce';
import { useToast } from '@/hooks/useToast';
import { adminCouponFormRoute, ROUTES } from '@/navigation/routes';
import { queryKeys } from '@/services/query/query-keys';

import { ADMIN_COUPONS_PAGINATION, isCouponActive } from '../constants';
import type { AdminCouponStatusFilter, CouponDto } from '../types';
import { useDeleteAdminCouponMutation } from './useAdminCouponsMutations';
import { useAdminCouponsListQuery } from './useAdminCouponsQueries';

export interface UseAdminCouponsScreenResult {
  listRef: RefObject<FlashListRef<CouponDto> | null>;
  coupons: CouponDto[];
  allLoadedCount: number;
  page: number;
  pageSize: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  isFetchingPage: boolean;
  searchQuery: string;
  statusFilter: AdminCouponStatusFilter;
  isSearching: boolean;
  isFiltered: boolean;
  isInitialLoading: boolean;
  isErrorState: boolean;
  isRefreshing: boolean;
  isSearchUpdating: boolean;
  error: unknown;
  couponToDelete: CouponDto | null;
  isDeleting: boolean;
  language: string;
  handlers: {
    onBack: () => void;
    onSearchChange: (text: string) => void;
    onClearSearch: () => void;
    onStatusFilterChange: (status: AdminCouponStatusFilter) => void;
    onResetFilters: () => void;
    onAddCoupon: () => void;
    onEditCoupon: (coupon: CouponDto) => void;
    onRequestDelete: (coupon: CouponDto) => void;
    onCancelDelete: () => void;
    onConfirmDelete: () => void;
    onRefresh: () => void;
    onRetry: () => void;
    onPageChange: (nextPage: number) => void;
  };
}

export function useAdminCouponsScreen(): UseAdminCouponsScreenResult {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t, i18n } = useTranslation();
  const { notify } = useToast();
  const listRef = useRef<FlashListRef<CouponDto> | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<AdminCouponStatusFilter>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [couponToDelete, setCouponToDelete] = useState<CouponDto | null>(null);

  const debouncedSearch = useDebounce(
    searchQuery.trim(),
    ADMIN_COUPONS_PAGINATION.SEARCH_DEBOUNCE_MS,
  );
  const filterKey = `${statusFilter}:${debouncedSearch}`;
  const [pagination, setPagination] = useState({ key: filterKey, page: DEFAULT_PAGE_NUMBER });
  const page = pagination.key === filterKey ? pagination.page : DEFAULT_PAGE_NUMBER;

  const queryParams = useMemo(
    () => ({
      page,
      limit: ADMIN_COUPONS_PAGINATION.DEFAULT_LIMIT,
      search: debouncedSearch || undefined,
    }),
    [debouncedSearch, page],
  );

  const query = useAdminCouponsListQuery(queryParams);
  const deleteMutation = useDeleteAdminCouponMutation();

  const { refetch } = query;

  const allCoupons = useMemo(() => query.data?.items ?? [], [query.data?.items]);

  const coupons = useMemo(() => {
    if (statusFilter === 'all') {
      return allCoupons;
    }
    return allCoupons.filter((coupon) => {
      const active = isCouponActive(coupon.expire);
      return statusFilter === 'active' ? active : !active;
    });
  }, [allCoupons, statusFilter]);

  const hasNextPage = query.data?.hasNextPage ?? false;
  const hasPreviousPage = page > DEFAULT_PAGE_NUMBER;
  const isFetchingPage = query.isPlaceholderData && query.isFetching;
  const isSearching = debouncedSearch.length > 0;
  const isFiltered = isSearching || statusFilter !== 'all';
  const isInitialLoading = query.isLoading && !query.data;
  const isErrorState = query.isError && !query.data;
  const isSearchUpdating = query.isFetching && !query.isLoading && !isFetchingPage && !isRefreshing;

  const scrollToTop = useCallback(() => {
    listRef.current?.scrollToOffset({ offset: 0, animated: true });
  }, []);

  const onBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.ADMIN);
  }, [router]);

  const onSearchChange = useCallback((text: string) => {
    setSearchQuery(text);
  }, []);

  const onClearSearch = useCallback(() => {
    setSearchQuery('');
    setPagination({ key: `${statusFilter}:`, page: DEFAULT_PAGE_NUMBER });
  }, [statusFilter]);

  const onStatusFilterChange = useCallback(
    (status: AdminCouponStatusFilter) => {
      setStatusFilter(status);
      setPagination({ key: `${status}:${debouncedSearch}`, page: DEFAULT_PAGE_NUMBER });
    },
    [debouncedSearch],
  );

  const onResetFilters = useCallback(() => {
    setSearchQuery('');
    setStatusFilter('all');
    setPagination({ key: 'all:', page: DEFAULT_PAGE_NUMBER });
  }, []);

  const onAddCoupon = useCallback(() => {
    router.push(adminCouponFormRoute());
  }, [router]);

  const onEditCoupon = useCallback(
    (coupon: CouponDto) => {
      router.push(adminCouponFormRoute(coupon._id));
    },
    [router],
  );

  const onRequestDelete = useCallback((coupon: CouponDto) => {
    setCouponToDelete(coupon);
  }, []);

  const onCancelDelete = useCallback(() => {
    if (!deleteMutation.isPending) {
      setCouponToDelete(null);
    }
  }, [deleteMutation.isPending]);

  const onConfirmDelete = useCallback(() => {
    if (!couponToDelete || deleteMutation.isPending) {
      return;
    }

    const targetId = couponToDelete._id;
    void deleteMutation
      .mutateAsync(targetId)
      .then(() => {
        setCouponToDelete(null);
        notify(t('admin.coupons.toasts.deletedSuccess'), { tone: 'success' });
      })
      .catch((deleteError: unknown) => {
        const mapped = mapAdminError(deleteError, t);
        setCouponToDelete(null);
        notify(mapped.message, { tone: 'error' });
      });
  }, [couponToDelete, deleteMutation, notify, t]);

  const onRefresh = useCallback(() => {
    setIsRefreshing(true);
    const task =
      page !== DEFAULT_PAGE_NUMBER
        ? (setPagination({ key: filterKey, page: DEFAULT_PAGE_NUMBER }),
          scrollToTop(),
          queryClient.invalidateQueries({ queryKey: queryKeys.coupons.lists() }))
        : refetch();
    void task.finally(() => {
      setIsRefreshing(false);
    });
  }, [filterKey, page, queryClient, refetch, scrollToTop]);

  const onRetry = useCallback(() => {
    void refetch();
  }, [refetch]);

  const onPageChange = useCallback(
    (nextPage: number) => {
      setPagination({ key: filterKey, page: nextPage });
      scrollToTop();
    },
    [filterKey, scrollToTop],
  );

  return {
    listRef,
    coupons,
    allLoadedCount: allCoupons.length,
    page,
    pageSize: ADMIN_COUPONS_PAGINATION.DEFAULT_LIMIT,
    hasNextPage,
    hasPreviousPage,
    isFetchingPage,
    searchQuery,
    statusFilter,
    isSearching,
    isFiltered,
    isInitialLoading,
    isErrorState,
    isRefreshing,
    isSearchUpdating,
    error: query.error,
    couponToDelete,
    isDeleting: deleteMutation.isPending,
    language: i18n.language,
    handlers: {
      onBack,
      onSearchChange,
      onClearSearch,
      onStatusFilterChange,
      onResetFilters,
      onAddCoupon,
      onEditCoupon,
      onRequestDelete,
      onCancelDelete,
      onConfirmDelete,
      onRefresh,
      onRetry,
      onPageChange,
    },
  };
}
