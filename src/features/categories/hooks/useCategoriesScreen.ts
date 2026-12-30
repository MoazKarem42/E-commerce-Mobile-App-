import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';

import { useDebounce } from '@/hooks/useDebounce';
import { ROUTES } from '@/navigation/routes';
import { flattenPaginatedPages } from '@/services/query/pagination';

import { CATEGORIES_PAGINATION } from '../constants';
import type { CategoryDto } from '../types';
import { useInfiniteCategoriesQuery } from './useInfiniteCategoriesQuery';

export function useCategoriesScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const debouncedSearch = useDebounce(searchQuery.trim(), CATEGORIES_PAGINATION.SEARCH_DEBOUNCE_MS);

  const query = useInfiniteCategoriesQuery({
    limit: CATEGORIES_PAGINATION.DEFAULT_LIMIT,
    search: debouncedSearch || undefined,
  });

  const { refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = query;

  const categories = useMemo(() => flattenPaginatedPages(query.data?.pages), [query.data?.pages]);

  const isSearching = debouncedSearch.length > 0;
  const isInitialLoading = query.isLoading && categories.length === 0;
  const isErrorState = query.isError && categories.length === 0;
  const isSearchUpdating =
    query.isFetching && !query.isLoading && !query.isFetchingNextPage && !isRefreshing;

  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.EXPLORE);
  }, []);

  const handleSearchChange = useCallback((text: string) => {
    setSearchQuery(text);
  }, []);

  const handleClearSearch = useCallback(() => {
    setSearchQuery('');
  }, []);

  const handleCategoryPress = useCallback((category: CategoryDto) => {
    router.push({
      pathname: ROUTES.PRODUCTS,
      params: {
        category: category._id,
        categoryName: category.name,
      },
    });
  }, []);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await refetch();
    } finally {
      setIsRefreshing(false);
    }
  }, [refetch]);

  const handleRetry = useCallback(() => {
    void refetch();
  }, [refetch]);

  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  return {
    categories,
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
      handleBack,
      handleSearchChange,
      handleClearSearch,
      handleCategoryPress,
      handleRefresh,
      handleRetry,
      handleEndReached,
    },
  };
}
