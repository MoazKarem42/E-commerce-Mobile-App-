import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { getApiErrorTranslationKey, normalizeApiError } from '@/api';
import { useDebounce } from '@/hooks/useDebounce';
import { useDirection } from '@/hooks/useDirection';
import { getBlogDetailRoute, ROUTES } from '@/navigation/routes';
import { flattenPaginatedPages, resetInfiniteQueryToFirstPage } from '@/services/query/pagination';
import type { AppLanguage } from '@/types/common';
import { formatTimestamp } from '@/utils/format';

import { BLOGS_ALL_CATEGORY_KEY, BLOGS_PAGINATION } from '../constants';
import type { BlogCategoryChip, BlogDto } from '../types';
import { useBlogsQuery } from './useBlogsQuery';
import { getInfiniteBlogsQueryKey, useInfiniteBlogsQuery } from './useInfiniteBlogsQuery';

export function formatBlogDate(isoDate: string, language: AppLanguage): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return '—';
  }
  try {
    return new Intl.DateTimeFormat(language === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(parsed);
  } catch {
    return formatTimestamp(parsed, 'MMM d, yyyy');
  }
}

export function useBlogsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { language } = useDirection();

  const [searchInput, setSearchInput] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const debouncedSearch = useDebounce(searchInput, BLOGS_PAGINATION.SEARCH_DEBOUNCE_MS);

  const queryParams = useMemo(
    () => ({
      search: debouncedSearch.trim() || undefined,
      category: selectedCategory ?? undefined,
      limit: BLOGS_PAGINATION.DEFAULT_LIMIT,
    }),
    [debouncedSearch, selectedCategory],
  );

  const blogsQuery = useInfiniteBlogsQuery(queryParams);
  const categorySeedQuery = useBlogsQuery({
    page: BLOGS_PAGINATION.INITIAL_PAGE,
    limit: BLOGS_PAGINATION.DEFAULT_LIMIT,
  });

  const articles = useMemo(
    () => flattenPaginatedPages(blogsQuery.data?.pages, (blog) => blog._id),
    [blogsQuery.data?.pages],
  );

  const seedArticles = categorySeedQuery.data?.items;

  const categoryChips = useMemo<BlogCategoryChip[]>(() => {
    const seen = new Set<string>();
    const categories: string[] = [];

    const addCategory = (raw?: string | null) => {
      const trimmed = raw?.trim();
      if (!trimmed) {
        return;
      }
      const key = trimmed.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        categories.push(trimmed);
      }
    };

    if (seedArticles) {
      for (const article of seedArticles) {
        addCategory(article.category);
      }
    }
    for (const article of articles) {
      addCategory(article.category);
    }
    addCategory(selectedCategory);

    const chips: BlogCategoryChip[] = [
      {
        key: BLOGS_ALL_CATEGORY_KEY,
        label: t('blogs.allCategories'),
        value: null,
        selected: selectedCategory === null,
      },
    ];

    for (const category of categories) {
      chips.push({
        key: category,
        label: category,
        value: category,
        selected: selectedCategory === category,
      });
    }

    return chips;
  }, [articles, seedArticles, selectedCategory, t]);

  const hasActiveFilters = Boolean(searchInput.trim() || selectedCategory);
  const isInitialLoading = blogsQuery.isPending && articles.length === 0;
  const isErrorState = blogsQuery.isError && articles.length === 0;

  const errorMessage = useMemo(() => {
    if (!blogsQuery.error) {
      return undefined;
    }
    const normalized = normalizeApiError(blogsQuery.error);
    return normalized.message || t(getApiErrorTranslationKey(normalized) as never);
  }, [blogsQuery.error, t]);

  const formatDate = useCallback(
    (isoDate: string) => formatBlogDate(isoDate, language),
    [language],
  );

  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.HOME);
  }, [router]);

  const handleSearchChange = useCallback((value: string) => {
    setSearchInput(value);
  }, []);

  const handleClearSearch = useCallback(() => {
    setSearchInput('');
  }, []);

  const handleSelectCategory = useCallback((category: string | null) => {
    setSelectedCategory(category);
  }, []);

  const handleClearFilters = useCallback(() => {
    setSearchInput('');
    setSelectedCategory(null);
  }, []);

  const handleArticlePress = useCallback(
    (article: BlogDto) => {
      const target = article.slug?.trim() || article._id;
      router.push(getBlogDetailRoute(target));
    },
    [router],
  );

  const handleLoadMore = useCallback(() => {
    if (blogsQuery.hasNextPage && !blogsQuery.isFetchingNextPage && !blogsQuery.isRefetching) {
      void blogsQuery.fetchNextPage();
    }
  }, [blogsQuery]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await resetInfiniteQueryToFirstPage(queryClient, getInfiniteBlogsQueryKey(queryParams));
    } finally {
      setIsRefreshing(false);
    }
  }, [queryClient, queryParams]);

  const handleRetry = useCallback(() => {
    void blogsQuery.refetch();
  }, [blogsQuery]);

  return {
    searchInput,
    articles,
    categoryChips,
    hasActiveFilters,
    isInitialLoading,
    isRefreshing,
    isFetching: blogsQuery.isFetching,
    isFetchingNextPage: blogsQuery.isFetchingNextPage,
    hasNextPage: Boolean(blogsQuery.hasNextPage),
    isErrorState,
    error: blogsQuery.error,
    errorMessage,
    formatDate,
    handlers: {
      handleBack,
      handleSearchChange,
      handleClearSearch,
      handleSelectCategory,
      handleClearFilters,
      handleArticlePress,
      handleLoadMore,
      handleRefresh,
      handleRetry,
    },
  };
}
