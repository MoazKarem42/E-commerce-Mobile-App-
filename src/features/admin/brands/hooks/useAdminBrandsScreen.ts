import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { mapAdminError } from '@/features/admin/shared';
import { useDebounce } from '@/hooks/useDebounce';
import { useToast } from '@/hooks/useToast';
import { adminBrandFormRoute } from '@/navigation/routes';
import { flattenPaginatedPages, resetInfiniteQueryToFirstPage } from '@/services/query/pagination';

import { ADMIN_BRANDS_PAGINATION } from '../constants';
import type { BrandDto } from '../types';
import { useDeleteAdminBrandMutation } from './useAdminBrandMutations';
import {
  getAdminInfiniteBrandsQueryKey,
  useAdminInfiniteBrandsQuery,
} from './useAdminBrandsQueries';

export interface UseAdminBrandsScreenResult {
  brands: BrandDto[];
  totalCount: number | undefined;
  searchQuery: string;
  isSearching: boolean;
  isInitialLoading: boolean;
  isErrorState: boolean;
  isRefreshing: boolean;
  isSearchUpdating: boolean;
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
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
    onEndReached: () => void;
  };
}

export function useAdminBrandsScreen(): UseAdminBrandsScreenResult {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { notify } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [brandToDelete, setBrandToDelete] = useState<BrandDto | null>(null);

  const debouncedSearch = useDebounce(
    searchQuery.trim(),
    ADMIN_BRANDS_PAGINATION.SEARCH_DEBOUNCE_MS,
  );
  const queryParams = useMemo(
    () => ({
      limit: ADMIN_BRANDS_PAGINATION.DEFAULT_LIMIT,
      search: debouncedSearch || undefined,
    }),
    [debouncedSearch],
  );

  const query = useAdminInfiniteBrandsQuery(queryParams);
  const deleteMutation = useDeleteAdminBrandMutation();

  const { refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = query;

  const brands = useMemo(
    () => flattenPaginatedPages(query.data?.pages, (brand) => brand._id),
    [query.data?.pages],
  );

  const totalCount = query.data?.pages[0]?.meta.totalItems;
  const isSearching = debouncedSearch.length > 0;
  const isInitialLoading = query.isLoading && brands.length === 0;
  const isErrorState = query.isError && brands.length === 0;
  const isSearchUpdating =
    query.isFetching && !query.isLoading && !query.isFetchingNextPage && !isRefreshing;

  const onSearchChange = useCallback((text: string) => {
    setSearchQuery(text);
  }, []);

  const onClearSearch = useCallback(() => {
    setSearchQuery('');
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
    void resetInfiniteQueryToFirstPage(
      queryClient,
      getAdminInfiniteBrandsQueryKey(queryParams),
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
    brands,
    totalCount,
    searchQuery,
    isSearching,
    isInitialLoading,
    isErrorState,
    isRefreshing,
    isSearchUpdating,
    isFetchingNextPage,
    hasNextPage: Boolean(hasNextPage),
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
      onEndReached,
    },
  };
}
