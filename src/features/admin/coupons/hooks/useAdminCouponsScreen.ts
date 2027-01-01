import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { mapAdminError } from '@/features/admin/shared';
import { useDebounce } from '@/hooks/useDebounce';
import { useToast } from '@/hooks/useToast';
import { adminCouponFormRoute, ROUTES } from '@/navigation/routes';
import { resetInfiniteQueryToFirstPage } from '@/services/query/pagination';

import { ADMIN_COUPONS_PAGINATION, isCouponActive } from '../constants';
import type { AdminCouponStatusFilter, CouponDto } from '../types';
import { useDeleteAdminCouponMutation } from './useAdminCouponsMutations';
import {
  getAdminInfiniteCouponsQueryKey,
  useAdminInfiniteCouponsQuery,
} from './useAdminCouponsQueries';

function dedupeCoupons(pages: readonly { items: CouponDto[] }[] | undefined): CouponDto[] {
  if (!pages || pages.length === 0) {
    return [];
  }
  const seen = new Set<string>();
  const result: CouponDto[] = [];
  for (const page of pages) {
    for (const coupon of page.items) {
      if (seen.has(coupon._id)) {
        continue;
      }
      seen.add(coupon._id);
      result.push(coupon);
    }
  }
  return result;
}

export interface UseAdminCouponsScreenResult {
  coupons: CouponDto[];
  allLoadedCount: number;
  searchQuery: string;
  statusFilter: AdminCouponStatusFilter;
  isSearching: boolean;
  isFiltered: boolean;
  isInitialLoading: boolean;
  isErrorState: boolean;
  isRefreshing: boolean;
  isSearchUpdating: boolean;
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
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
    onEndReached: () => void;
  };
}

export function useAdminCouponsScreen(): UseAdminCouponsScreenResult {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t, i18n } = useTranslation();
  const { notify } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<AdminCouponStatusFilter>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [couponToDelete, setCouponToDelete] = useState<CouponDto | null>(null);

  const debouncedSearch = useDebounce(
    searchQuery.trim(),
    ADMIN_COUPONS_PAGINATION.SEARCH_DEBOUNCE_MS,
  );
  const queryParams = useMemo(
    () => ({
      limit: ADMIN_COUPONS_PAGINATION.DEFAULT_LIMIT,
      search: debouncedSearch || undefined,
    }),
    [debouncedSearch],
  );

  const query = useAdminInfiniteCouponsQuery(queryParams);
  const deleteMutation = useDeleteAdminCouponMutation();

  const { refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = query;

  const allCoupons = useMemo(() => dedupeCoupons(query.data?.pages), [query.data?.pages]);

  const coupons = useMemo(() => {
    if (statusFilter === 'all') {
      return allCoupons;
    }
    return allCoupons.filter((coupon) => {
      const active = isCouponActive(coupon.expire);
      return statusFilter === 'active' ? active : !active;
    });
  }, [allCoupons, statusFilter]);

  const isSearching = debouncedSearch.length > 0;
  const isFiltered = isSearching || statusFilter !== 'all';
  const isInitialLoading = query.isLoading && allCoupons.length === 0;
  const isErrorState = query.isError && allCoupons.length === 0;
  const isSearchUpdating =
    query.isFetching && !query.isLoading && !query.isFetchingNextPage && !isRefreshing;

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
  }, []);

  const onStatusFilterChange = useCallback((status: AdminCouponStatusFilter) => {
    setStatusFilter(status);
  }, []);

  const onResetFilters = useCallback(() => {
    setSearchQuery('');
    setStatusFilter('all');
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
    void resetInfiniteQueryToFirstPage(
      queryClient,
      getAdminInfiniteCouponsQueryKey(queryParams),
    ).finally(() => {
      setIsRefreshing(false);
    });
  }, [queryClient, queryParams]);

  const onRetry = useCallback(() => {
    void refetch();
  }, [refetch]);

  const onEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  return {
    coupons,
    allLoadedCount: allCoupons.length,
    searchQuery,
    statusFilter,
    isSearching,
    isFiltered,
    isInitialLoading,
    isErrorState,
    isRefreshing,
    isSearchUpdating,
    isFetchingNextPage,
    hasNextPage: Boolean(hasNextPage),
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
      onEndReached,
    },
  };
}
