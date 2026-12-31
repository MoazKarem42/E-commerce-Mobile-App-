import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { DEFAULT_PAGE_LIMIT } from '@/constants/pagination';
import { useCurrentUserQuery } from '@/features/auth';
import { type BrandDto, useBrandsQuery } from '@/features/brands';
import { useDirection } from '@/hooks/useDirection';
import { useToast } from '@/hooks/useToast';
import { ROUTES } from '@/navigation/routes';
import { flattenPaginatedPages, resetInfiniteQueryToFirstPage } from '@/services/query/pagination';

import { CATEGORIES_PAGINATION } from '../constants';
import type { CategoryDto, SubCategoryDto } from '../types';
import { useCategoriesQuery } from './useCategoriesQuery';
import {
  getInfiniteSubCategoriesQueryKey,
  useInfiniteSubCategoriesQuery,
} from './useInfiniteSubCategoriesQuery';

export function useCategoriesHubScreen() {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { language, changeLanguage } = useDirection();
  const { notify } = useToast();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const subCategoriesParams = useMemo(() => ({ limit: DEFAULT_PAGE_LIMIT }), []);

  const currentUserQuery = useCurrentUserQuery();
  const categoriesQuery = useCategoriesQuery({
    page: 1,
    limit: DEFAULT_PAGE_LIMIT,
  });
  const subCategoriesQuery = useInfiniteSubCategoriesQuery(subCategoriesParams);
  const brandsQuery = useBrandsQuery({
    page: 1,
    limit: CATEGORIES_PAGINATION.HUB_BRANDS_LIMIT,
  });

  const { refetch: refetchCategories } = categoriesQuery;
  const {
    hasNextPage: hasMoreSubCategories,
    isFetchingNextPage: isFetchingMoreSubCategories,
    fetchNextPage: fetchMoreSubCategories,
  } = subCategoriesQuery;
  const { refetch: refetchBrands } = brandsQuery;

  const categories = useMemo(
    () => categoriesQuery.data?.items ?? [],
    [categoriesQuery.data?.items],
  );
  const subCategories = useMemo(
    () => flattenPaginatedPages(subCategoriesQuery.data?.pages, (subCategory) => subCategory._id),
    [subCategoriesQuery.data?.pages],
  );
  const brands = useMemo(() => brandsQuery.data?.items ?? [], [brandsQuery.data?.items]);

  const categoriesById = useMemo(() => {
    const map = new Map<string, CategoryDto>();
    for (const category of categories) {
      map.set(category._id, category);
    }
    return map;
  }, [categories]);

  const userName = currentUserQuery.data?.name;
  const greeting = userName ? t('home.greetingUser', { name: userName }) : t('home.greetingGuest');

  const isCategoriesLoading = categoriesQuery.isLoading && categories.length === 0;
  const isCategoriesError = categoriesQuery.isError && categories.length === 0;
  const isBrandsLoading = brandsQuery.isLoading && brands.length === 0;
  const isBrandsError = brandsQuery.isError && brands.length === 0;

  const handleToggleLanguage = useCallback(() => {
    void changeLanguage(language === 'en' ? 'ar' : 'en');
  }, [changeLanguage, language]);

  const handleNotificationPress = useCallback(() => {
    notify(t('home.notificationsToast'), { tone: 'info' });
  }, [notify, t]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await Promise.allSettled([
        refetchCategories(),
        resetInfiniteQueryToFirstPage(
          queryClient,
          getInfiniteSubCategoriesQueryKey(subCategoriesParams),
        ),
        refetchBrands(),
      ]);
    } finally {
      setIsRefreshing(false);
    }
  }, [queryClient, refetchBrands, refetchCategories, subCategoriesParams]);

  const handleLoadMoreSubCategories = useCallback(() => {
    if (hasMoreSubCategories && !isFetchingMoreSubCategories) {
      void fetchMoreSubCategories();
    }
  }, [fetchMoreSubCategories, hasMoreSubCategories, isFetchingMoreSubCategories]);

  const handleBrowseAllCategories = useCallback(() => {
    router.push(ROUTES.CATEGORIES);
  }, []);

  const handleRetryCategories = useCallback(() => {
    void refetchCategories();
  }, [refetchCategories]);

  const handleRetryBrands = useCallback(() => {
    void refetchBrands();
  }, [refetchBrands]);

  const handleCategoryPress = useCallback((category: CategoryDto) => {
    router.push({
      pathname: ROUTES.PRODUCTS,
      params: {
        category: category._id,
        categoryName: category.name,
      },
    });
  }, []);

  const handleSubCategoryPress = useCallback(
    (subCategory: SubCategoryDto) => {
      const parentName = categoriesById.get(subCategory.category)?.name;
      router.push({
        pathname: ROUTES.PRODUCTS,
        params: parentName
          ? { category: subCategory.category, categoryName: parentName }
          : { category: subCategory.category },
      });
    },
    [categoriesById],
  );

  const handleBrandPress = useCallback((brand: BrandDto) => {
    router.push({
      pathname: ROUTES.PRODUCTS,
      params: {
        brand: brand._id,
        brandName: brand.name,
      },
    });
  }, []);

  const handleBrowseAllBrands = useCallback(() => {
    router.push(ROUTES.BRANDS);
  }, []);

  return {
    greeting,
    categories,
    subCategories,
    hasMoreSubCategories: Boolean(hasMoreSubCategories),
    isFetchingMoreSubCategories,
    brands,
    isRefreshing,
    isCategoriesLoading,
    isCategoriesError,
    categoriesError: categoriesQuery.error,
    isBrandsLoading,
    isBrandsError,
    brandsError: brandsQuery.error,
    handlers: {
      handleToggleLanguage,
      handleNotificationPress,
      handleRefresh,
      handleRetryCategories,
      handleRetryBrands,
      handleCategoryPress,
      handleSubCategoryPress,
      handleLoadMoreSubCategories,
      handleBrowseAllCategories,
      handleBrandPress,
      handleBrowseAllBrands,
    },
  };
}
