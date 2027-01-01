import type { FlashListRef } from '@shopify/flash-list';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { type RefObject, useCallback, useMemo, useRef, useState } from 'react';

import { DEFAULT_PAGE_NUMBER } from '@/constants/pagination';
import { useDebounce } from '@/hooks/useDebounce';
import { adminCustomerDetailRoute, ROUTES } from '@/navigation/routes';
import { queryKeys } from '@/services/query/query-keys';

import { ADMIN_CUSTOMERS_PAGINATION } from '../constants';
import type { AuthUser } from '../types';
import { useAdminCustomersListQuery } from './useAdminCustomersQueries';

export interface UseAdminCustomersScreenResult {
  listRef: RefObject<FlashListRef<AuthUser> | null>;
  customers: AuthUser[];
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
  handlers: {
    onBack: () => void;
    onSearchChange: (text: string) => void;
    onClearSearch: () => void;
    onViewCustomer: (customer: AuthUser) => void;
    onRefresh: () => void;
    onRetry: () => void;
    onPageChange: (nextPage: number) => void;
  };
}

export function useAdminCustomersScreen(): UseAdminCustomersScreenResult {
  const router = useRouter();
  const queryClient = useQueryClient();
  const listRef = useRef<FlashListRef<AuthUser> | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const debouncedSearch = useDebounce(
    searchQuery.trim(),
    ADMIN_CUSTOMERS_PAGINATION.SEARCH_DEBOUNCE_MS,
  );
  const filterKey = debouncedSearch;
  const [pagination, setPagination] = useState({ key: filterKey, page: DEFAULT_PAGE_NUMBER });
  const page = pagination.key === filterKey ? pagination.page : DEFAULT_PAGE_NUMBER;

  const queryParams = useMemo(
    () => ({
      page,
      limit: ADMIN_CUSTOMERS_PAGINATION.DEFAULT_LIMIT,
      search: debouncedSearch || undefined,
    }),
    [debouncedSearch, page],
  );

  const query = useAdminCustomersListQuery(queryParams);
  const { refetch } = query;

  const customers = useMemo(() => query.data?.items ?? [], [query.data?.items]);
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
    setPagination({ key: '', page: DEFAULT_PAGE_NUMBER });
  }, []);

  const onViewCustomer = useCallback(
    (customer: AuthUser) => {
      router.push(adminCustomerDetailRoute(customer._id));
    },
    [router],
  );

  const onRefresh = useCallback(() => {
    setIsRefreshing(true);
    const task =
      page !== DEFAULT_PAGE_NUMBER
        ? (setPagination({ key: filterKey, page: DEFAULT_PAGE_NUMBER }),
          scrollToTop(),
          queryClient.invalidateQueries({ queryKey: queryKeys.admin.users.lists() }))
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
    customers,
    page,
    pageSize: ADMIN_CUSTOMERS_PAGINATION.DEFAULT_LIMIT,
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
    handlers: {
      onBack,
      onSearchChange,
      onClearSearch,
      onViewCustomer,
      onRefresh,
      onRetry,
      onPageChange,
    },
  };
}
