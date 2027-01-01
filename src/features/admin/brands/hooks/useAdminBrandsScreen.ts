import type { FlashListRef } from '@shopify/flash-list';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { type RefObject, useCallback, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { DEFAULT_PAGE_NUMBER } from '@/constants/pagination';
import { mapAdminError } from '@/features/admin/shared';
import { useDebounce } from '@/hooks/useDebounce';
import { useToast } from '@/hooks/useToast';
import { adminBrandFormRoute } from '@/navigation/routes';
import { queryKeys } from '@/services/query/query-keys';

import { ADMIN_BRANDS_PAGINATION } from '../constants';
import type { BrandDto } from '../types';
import { useDeleteAdminBrandMutation } from './useAdminBrandMutations';
import { useAdminBrandsListQuery } from './useAdminBrandsQueries';

export interface UseAdminBrandsScreenResult {
  listRef: RefObject<FlashListRef<BrandDto> | null>;
  brands: BrandDto[];
  page: number;
  pageSize: number;
  totalPages: number | undefined;
  totalItems: number | undefined;
  totalCount: number | undefined;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  isFetchingPage: boolean;
  searchQuery: string;
  isSearching: boolean;
  isInitialLoading: boolean;
  isErrorState: boolean;
  isRefreshing: boolean;
  isSearchUpdating: boolean;
  error: unknown;
  brandToDelete: BrandDto | null;
  isDeleting: boolean;
  handlers: {
    onSearchChange: (text: string) => void;
    onClearSearch: () => void;
    onAddBrand: () => void;
    onEditBrand: (brand: BrandDto) => void;
    onRequestDelete: (brand: BrandDto) => void;
    onCancelDelete: () => void;
    onConfirmDelete: () => void;
    onRefresh: () => void;
    onRetry: () => void;
    onPageChange: (nextPage: number) => void;
  };
}

export function useAdminBrandsScreen(): UseAdminBrandsScreenResult {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { notify } = useToast();
  const listRef = useRef<FlashListRef<BrandDto> | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [brandToDelete, setBrandToDelete] = useState<BrandDto | null>(null);

  const debouncedSearch = useDebounce(
    searchQuery.trim(),
    ADMIN_BRANDS_PAGINATION.SEARCH_DEBOUNCE_MS,
  );
  const filterKey = debouncedSearch;
  const [pagination, setPagination] = useState({ key: filterKey, page: DEFAULT_PAGE_NUMBER });
  const page = pagination.key === filterKey ? pagination.page : DEFAULT_PAGE_NUMBER;

  const queryParams = useMemo(
    () => ({
      page,
      limit: ADMIN_BRANDS_PAGINATION.DEFAULT_LIMIT,
      search: debouncedSearch || undefined,
    }),
    [debouncedSearch, page],
  );

  const query = useAdminBrandsListQuery(queryParams);
  const deleteMutation = useDeleteAdminBrandMutation();

  const { refetch } = query;

  const brands = useMemo(() => query.data?.items ?? [], [query.data?.items]);
  const meta = query.data?.meta;
  const totalItems = meta?.totalItems;
  const totalPages = meta?.totalPages;
  const hasNextPage = meta?.hasNextPage ?? false;
  const hasPreviousPage = meta?.hasPreviousPage ?? page > DEFAULT_PAGE_NUMBER;
  const isFetchingPage = query.isPlaceholderData && query.isFetching;
  const isSearching = debouncedSearch.length > 0;
  const isInitialLoading = query.isLoading && !query.data;
  const isErrorState = query.isError && !query.data;
  const isSearchUpdating = query.isFetching && !query.isLoading && !isFetchingPage && !isRefreshing;

  const scrollToTop = useCallback(() => {
    listRef.current?.scrollToOffset({ offset: 0, animated: true });
  }, []);

  const onSearchChange = useCallback((text: string) => {
    setSearchQuery(text);
  }, []);

  const onClearSearch = useCallback(() => {
    setSearchQuery('');
    setPagination({ key: '', page: DEFAULT_PAGE_NUMBER });
  }, []);

  const onAddBrand = useCallback(() => {
    router.push(adminBrandFormRoute());
  }, [router]);

  const onEditBrand = useCallback(
    (brand: BrandDto) => {
      router.push(adminBrandFormRoute(brand._id));
    },
    [router],
  );

  const onRequestDelete = useCallback((brand: BrandDto) => {
    setBrandToDelete(brand);
  }, []);

  const onCancelDelete = useCallback(() => {
    if (!deleteMutation.isPending) {
      setBrandToDelete(null);
    }
  }, [deleteMutation.isPending]);

  const onConfirmDelete = useCallback(() => {
    if (!brandToDelete || deleteMutation.isPending) {
      return;
    }

    const targetId = brandToDelete._id;
    void deleteMutation
      .mutateAsync(targetId)
      .then(() => {
        setBrandToDelete(null);
        notify(t('admin.brands.toasts.deleted'), { tone: 'success' });
      })
      .catch((deleteError: unknown) => {
        const mapped = mapAdminError(deleteError, t);
        setBrandToDelete(null);
        notify(mapped.message, { tone: 'error' });
      });
  }, [brandToDelete, deleteMutation, notify, t]);

  const onRefresh = useCallback(() => {
    setIsRefreshing(true);
    const task =
      page !== DEFAULT_PAGE_NUMBER
        ? (setPagination({ key: filterKey, page: DEFAULT_PAGE_NUMBER }),
          scrollToTop(),
          queryClient.invalidateQueries({ queryKey: queryKeys.brands.lists() }))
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
    brands,
    page,
    pageSize: ADMIN_BRANDS_PAGINATION.DEFAULT_LIMIT,
    totalPages,
    totalItems,
    totalCount: totalItems,
    hasNextPage,
    hasPreviousPage,
    isFetchingPage,
    searchQuery,
    isSearching,
    isInitialLoading,
    isErrorState,
    isRefreshing,
    isSearchUpdating,
    error: query.error,
    brandToDelete,
    isDeleting: deleteMutation.isPending,
    handlers: {
      onSearchChange,
      onClearSearch,
      onAddBrand,
      onEditBrand,
      onRequestDelete,
      onCancelDelete,
      onConfirmDelete,
      onRefresh,
      onRetry,
      onPageChange,
    },
  };
}
