import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';

import { useDebounce } from '@/hooks/useDebounce';
import { ROUTES } from '@/navigation/routes';
import { flattenPaginatedPages } from '@/services/query/pagination';

import { BRANDS_PAGINATION } from '../constants';
import type { BrandDto } from '../types';
import { useInfiniteBrandsQuery } from './useInfiniteBrandsQuery';

export function useBrandsScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const debouncedSearch = useDebounce(searchQuery.trim(), BRANDS_PAGINATION.SEARCH_DEBOUNCE_MS);

  const query = useInfiniteBrandsQuery({
    limit: BRANDS_PAGINATION.DEFAULT_LIMIT,
    search: debouncedSearch || undefined,
  });

  const { refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = query;

  const brands = useMemo(() => flattenPaginatedPages(query.data?.pages), [query.data?.pages]);

  const isSearching = debouncedSearch.length > 0;
  const isInitialLoading = query.isLoading && brands.length === 0;
  const isErrorState = query.isError && brands.length === 0;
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

  const handleBrandPress = useCallback((brand: BrandDto) => {
    router.push({
      pathname: ROUTES.PRODUCTS,
      params: {
        brand: brand._id,
        brandName: brand.name,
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
    brands,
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
      handleBrandPress,
      handleRefresh,
      handleRetry,
      handleEndReached,
    },
  };
}
