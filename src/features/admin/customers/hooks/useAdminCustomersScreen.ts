import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';

import { useDebounce } from '@/hooks/useDebounce';
import { adminCustomerDetailRoute, ROUTES } from '@/navigation/routes';
import { flattenPaginatedPages, resetInfiniteQueryToFirstPage } from '@/services/query/pagination';

import { ADMIN_CUSTOMERS_PAGINATION } from '../constants';
import type { AuthUser } from '../types';
import {
  getAdminInfiniteCustomersQueryKey,
  useAdminInfiniteCustomersQuery,
} from './useAdminCustomersQueries';

export interface UseAdminCustomersScreenResult {
  customers: AuthUser[];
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
  handlers: {
    onBack: () => void;
    onSearchChange: (text: string) => void;
    onClearSearch: () => void;
    onViewCustomer: (customer: AuthUser) => void;
    onRefresh: () => void;
    onRetry: () => void;
    onEndReached: () => void;
  };
}

export function useAdminCustomersScreen(): UseAdminCustomersScreenResult {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [searchQuery, setSearchQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const debouncedSearch = useDebounce(
    searchQuery.trim(),
    ADMIN_CUSTOMERS_PAGINATION.SEARCH_DEBOUNCE_MS,
  );
  const queryParams = useMemo(
    () => ({
      limit: ADMIN_CUSTOMERS_PAGINATION.DEFAULT_LIMIT,
      search: debouncedSearch || undefined,
    }),
    [debouncedSearch],
  );

  const query = useAdminInfiniteCustomersQuery(queryParams);
  const { refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = query;

  const customers = useMemo(
    () => flattenPaginatedPages(query.data?.pages, (customer) => customer._id),
    [query.data?.pages],
  );

  const totalCount = query.data?.pages[0]?.meta.totalItems;
  const isSearching = debouncedSearch.length > 0;
  const isInitialLoading = query.isLoading && customers.length === 0;
  const isErrorState = query.isError && customers.length === 0;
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

  const onViewCustomer = useCallback(
    (customer: AuthUser) => {
      router.push(adminCustomerDetailRoute(customer._id));
    },
    [router],
  );

  const onRefresh = useCallback(() => {
    setIsRefreshing(true);
    void resetInfiniteQueryToFirstPage(
      queryClient,
      getAdminInfiniteCustomersQueryKey(queryParams),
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
    customers,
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
    handlers: {
      onBack,
      onSearchChange,
      onClearSearch,
      onViewCustomer,
      onRefresh,
      onRetry,
      onEndReached,
    },
  };
}
