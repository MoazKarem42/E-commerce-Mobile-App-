import { useQueryClient } from '@tanstack/react-query';
import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { DEFAULT_PAGE_LIMIT } from '@/constants/pagination';
import { useInfiniteBrandsQuery } from '@/features/brands';
import { useInfiniteCategoriesQuery } from '@/features/categories';
import { mapWishlistError, useToggleWishlistMutation, useWishlistIds } from '@/features/wishlist';
import { useDebounce } from '@/hooks/useDebounce';
import { useDirection } from '@/hooks/useDirection';
import { useToast } from '@/hooks/useToast';
import { getProductDetailRoute, ROUTES } from '@/navigation/routes';
import { useAuthSession } from '@/navigation/useAuthSession';
import { flattenPaginatedPages, resetInfiniteQueryToFirstPage } from '@/services/query/pagination';
import { formatCurrency } from '@/utils/format';

import { PRODUCTS_DEFAULTS } from '../constants';
import type { ProductFiltersState, ProductListItemDto } from '../types';
import { mapProductsApiError } from './products-error-mapper';
import { getInfiniteProductsQueryKey, useInfiniteProductsQuery } from './useInfiniteProductsQuery';
import { useProductQuickView } from './useProductQuickView';

export interface ActiveFilterChipItem {
  key: 'category' | 'brand' | 'price';
  label: string;
  onRemove: () => void;
}

function readSingleParam(value: string | string[] | undefined): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  const trimmed = raw?.trim();
  return trimmed ? trimmed : undefined;
}

function parsePriceParam(value: string | undefined): number | undefined {
  if (!value) {
    return undefined;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

function buildProductsReturnTo(search: string, filters: ProductFiltersState): string {
  const params = new URLSearchParams();
  const trimmedSearch = search.trim();
  if (trimmedSearch) {
    params.set('search', trimmedSearch);
  }
  if (filters.category) {
    params.set('category', filters.category);
  }
  if (filters.brand) {
    params.set('brand', filters.brand);
  }
  if (filters.minPrice !== undefined) {
    params.set('minPrice', String(filters.minPrice));
  }
  if (filters.maxPrice !== undefined) {
    params.set('maxPrice', String(filters.maxPrice));
  }
  const query = params.toString();
  return query ? `${ROUTES.PRODUCTS}?${query}` : ROUTES.PRODUCTS;
}

export function useProductListingScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { language } = useDirection();
  const { notify } = useToast();
  const { isAuthenticated, setPendingRedirect } = useAuthSession();

  const wishlistIds = useWishlistIds();
  const toggleWishlistMutation = useToggleWishlistMutation();
  const { openQuickView } = useProductQuickView();

  const rawParams = useLocalSearchParams<{
    search?: string | string[];
    category?: string | string[];
    categoryName?: string | string[];
    brand?: string | string[];
    brandName?: string | string[];
    minPrice?: string | string[];
    maxPrice?: string | string[];
  }>();

  const paramSearch = readSingleParam(rawParams.search) ?? '';
  const paramCategory = readSingleParam(rawParams.category);
  const paramCategoryName = readSingleParam(rawParams.categoryName);
  const paramBrand = readSingleParam(rawParams.brand);
  const paramBrandName = readSingleParam(rawParams.brandName);
  const paramMinPrice = parsePriceParam(readSingleParam(rawParams.minPrice));
  const paramMaxPrice = parsePriceParam(readSingleParam(rawParams.maxPrice));

  const paramsSignature = `${paramSearch}|${paramCategory ?? ''}|${paramBrand ?? ''}|${paramMinPrice ?? ''}|${paramMaxPrice ?? ''}`;

  const [localState, setLocalState] = useState<{
    signature: string;
    searchInput: string;
    filters: ProductFiltersState;
  }>(() => ({
    signature: paramsSignature,
    searchInput: paramSearch,
    filters: {
      category: paramCategory,
      brand: paramBrand,
      minPrice: paramMinPrice,
      maxPrice: paramMaxPrice,
    },
  }));
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const isSyncedWithParams = localState.signature === paramsSignature;
  const searchInput = isSyncedWithParams ? localState.searchInput : paramSearch;
  const filters = useMemo<ProductFiltersState>(
    () =>
      isSyncedWithParams
        ? localState.filters
        : {
            category: paramCategory,
            brand: paramBrand,
            minPrice: paramMinPrice,
            maxPrice: paramMaxPrice,
          },
    [
      isSyncedWithParams,
      localState.filters,
      paramBrand,
      paramCategory,
      paramMaxPrice,
      paramMinPrice,
    ],
  );

  const updateLocalFilters = useCallback(
    (updater: (prev: ProductFiltersState) => ProductFiltersState) => {
      setLocalState((prev) => {
        const baseSearch = prev.signature === paramsSignature ? prev.searchInput : paramSearch;
        const baseFilters =
          prev.signature === paramsSignature
            ? prev.filters
            : {
                category: paramCategory,
                brand: paramBrand,
                minPrice: paramMinPrice,
                maxPrice: paramMaxPrice,
              };
        return {
          signature: paramsSignature,
          searchInput: baseSearch,
          filters: updater(baseFilters),
        };
      });
    },
    [paramBrand, paramCategory, paramMaxPrice, paramMinPrice, paramSearch, paramsSignature],
  );

  const debouncedSearch = useDebounce(searchInput, PRODUCTS_DEFAULTS.SEARCH_DEBOUNCE_MS);

  const productsParams = useMemo(
    () => ({
      limit: PRODUCTS_DEFAULTS.PAGE_LIMIT,
      search: debouncedSearch,
      category: filters.category,
      brand: filters.brand,
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
    }),
    [debouncedSearch, filters.brand, filters.category, filters.maxPrice, filters.minPrice],
  );

  const productsQuery = useInfiniteProductsQuery(productsParams);

  const categoriesQuery = useInfiniteCategoriesQuery({ limit: DEFAULT_PAGE_LIMIT });
  const brandsQuery = useInfiniteBrandsQuery({ limit: DEFAULT_PAGE_LIMIT });

  const items = useMemo<ProductListItemDto[]>(
    () => flattenPaginatedPages(productsQuery.data?.pages, (item) => item._id),
    [productsQuery.data?.pages],
  );

  const totalCount = productsQuery.data?.pages[0]?.meta.totalItems ?? items.length;

  const categories = useMemo(
    () => flattenPaginatedPages(categoriesQuery.data?.pages, (category) => category._id),
    [categoriesQuery.data?.pages],
  );
  const brands = useMemo(
    () => flattenPaginatedPages(brandsQuery.data?.pages, (brand) => brand._id),
    [brandsQuery.data?.pages],
  );

  const removeCategoryFilter = useCallback(() => {
    updateLocalFilters((prev) => ({ ...prev, category: undefined }));
  }, [updateLocalFilters]);

  const removeBrandFilter = useCallback(() => {
    updateLocalFilters((prev) => ({ ...prev, brand: undefined }));
  }, [updateLocalFilters]);

  const removePriceFilter = useCallback(() => {
    updateLocalFilters((prev) => ({ ...prev, minPrice: undefined, maxPrice: undefined }));
  }, [updateLocalFilters]);

  const activeFilters = useMemo<ActiveFilterChipItem[]>(() => {
    const chips: ActiveFilterChipItem[] = [];

    if (filters.category) {
      const categoryName =
        categories.find((c) => c._id === filters.category)?.name ??
        (filters.category === paramCategory ? paramCategoryName : undefined) ??
        filters.category;
      chips.push({
        key: 'category',
        label: t('products.activeCategory', { name: categoryName }),
        onRemove: removeCategoryFilter,
      });
    }

    if (filters.brand) {
      const brandName =
        brands.find((b) => b._id === filters.brand)?.name ??
        (filters.brand === paramBrand ? paramBrandName : undefined) ??
        filters.brand;
      chips.push({
        key: 'brand',
        label: t('products.activeBrand', { name: brandName }),
        onRemove: removeBrandFilter,
      });
    }

    if (filters.minPrice !== undefined && filters.maxPrice !== undefined) {
      chips.push({
        key: 'price',
        label: t('products.activePriceRange', {
          min: formatCurrency(filters.minPrice, 'EGP', language),
          max: formatCurrency(filters.maxPrice, 'EGP', language),
        }),
        onRemove: removePriceFilter,
      });
    } else if (filters.minPrice !== undefined) {
      chips.push({
        key: 'price',
        label: t('products.activeMinPrice', {
          price: formatCurrency(filters.minPrice, 'EGP', language),
        }),
        onRemove: removePriceFilter,
      });
    } else if (filters.maxPrice !== undefined) {
      chips.push({
        key: 'price',
        label: t('products.activeMaxPrice', {
          price: formatCurrency(filters.maxPrice, 'EGP', language),
        }),
        onRemove: removePriceFilter,
      });
    }

    return chips;
  }, [
    brands,
    categories,
    filters.brand,
    filters.category,
    filters.maxPrice,
    filters.minPrice,
    language,
    paramBrand,
    paramBrandName,
    paramCategory,
    paramCategoryName,
    removeBrandFilter,
    removeCategoryFilter,
    removePriceFilter,
    t,
  ]);

  const activeFilterCount = activeFilters.length;
  const hasSearchOrFilters = Boolean(debouncedSearch.trim()) || activeFilterCount > 0;

  const isInitialLoading = productsQuery.isPending && items.length === 0;
  const isErrorState = productsQuery.isError && items.length === 0;
  const errorMessage = isErrorState
    ? mapProductsApiError(productsQuery.error, t, 'list').message
    : undefined;

  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.HOME);
  }, [router]);

  const handleSearchChange = useCallback(
    (value: string) => {
      setLocalState((prev) => {
        const baseFilters =
          prev.signature === paramsSignature
            ? prev.filters
            : {
                category: paramCategory,
                brand: paramBrand,
                minPrice: paramMinPrice,
                maxPrice: paramMaxPrice,
              };
        return {
          signature: paramsSignature,
          searchInput: value,
          filters: baseFilters,
        };
      });
    },
    [paramBrand, paramCategory, paramMaxPrice, paramMinPrice, paramsSignature],
  );

  const handleClearSearch = useCallback(() => {
    handleSearchChange('');
  }, [handleSearchChange]);

  const handleOpenFilterSheet = useCallback(() => {
    setIsFilterSheetOpen(true);
  }, []);

  const handleCloseFilterSheet = useCallback(() => {
    setIsFilterSheetOpen(false);
  }, []);

  const handleApplyFilters = useCallback(
    (nextFilters: ProductFiltersState) => {
      updateLocalFilters(() => nextFilters);
      setIsFilterSheetOpen(false);
    },
    [updateLocalFilters],
  );

  const handleResetFilters = useCallback(() => {
    updateLocalFilters(() => ({}));
    setIsFilterSheetOpen(false);
  }, [updateLocalFilters]);

  const handleClearAllFiltersAndSearch = useCallback(() => {
    setLocalState({
      signature: paramsSignature,
      searchInput: '',
      filters: {},
    });
  }, [paramsSignature]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await resetInfiniteQueryToFirstPage(queryClient, getInfiniteProductsQueryKey(productsParams));
    } finally {
      setIsRefreshing(false);
    }
  }, [productsParams, queryClient]);

  const handleLoadMoreCategories = useCallback(() => {
    if (categoriesQuery.hasNextPage && !categoriesQuery.isFetchingNextPage) {
      void categoriesQuery.fetchNextPage();
    }
  }, [categoriesQuery]);

  const handleLoadMoreBrands = useCallback(() => {
    if (brandsQuery.hasNextPage && !brandsQuery.isFetchingNextPage) {
      void brandsQuery.fetchNextPage();
    }
  }, [brandsQuery]);

  const handleLoadMore = useCallback(() => {
    if (productsQuery.hasNextPage && !productsQuery.isFetchingNextPage) {
      void productsQuery.fetchNextPage();
    }
  }, [productsQuery]);

  const handleRetry = useCallback(() => {
    void productsQuery.refetch();
  }, [productsQuery]);

  const handleProductPress = useCallback(
    (productId: string) => {
      router.push(getProductDetailRoute(productId) as Href);
    },
    [router],
  );

  const handleQuickViewProduct = useCallback(
    (product: ProductListItemDto) => {
      openQuickView(product);
    },
    [openQuickView],
  );

  const handleToggleWishlist = useCallback(
    (product: ProductListItemDto) => {
      if (!isAuthenticated) {
        const returnTo = buildProductsReturnTo(searchInput, filters);
        setPendingRedirect(returnTo);
        router.push({ pathname: ROUTES.AUTH_LOGIN, params: { returnTo } });
        return;
      }

      const isCurrentlyWishlisted = wishlistIds.has(product._id);
      toggleWishlistMutation.mutate(
        {
          productId: product._id,
          isCurrentlyWishlisted,
          productSnapshot: {
            _id: product._id,
            title: product.title,
            imageCover: product.imageCover,
            price: product.price,
            priceAfterDiscount: product.priceAfterDiscount,
          },
        },
        {
          onSuccess: () => {
            notify(
              t(
                isCurrentlyWishlisted ? 'wishlist.removedFromWishlist' : 'wishlist.addedToWishlist',
              ),
              { tone: 'success' },
            );
          },
          onError: (error) => {
            const mapped = mapWishlistError(error, t);
            notify(mapped.message, {
              tone: mapped.isAlreadyInWishlist ? 'info' : 'error',
            });
          },
        },
      );
    },
    [
      filters,
      isAuthenticated,
      notify,
      router,
      searchInput,
      setPendingRedirect,
      t,
      toggleWishlistMutation,
      wishlistIds,
    ],
  );

  return {
    searchInput,
    filters,
    items,
    wishlistIds,
    totalCount,
    categories,
    brands,
    isCategoriesLoading: categoriesQuery.isPending && categories.length === 0,
    isBrandsLoading: brandsQuery.isPending && brands.length === 0,
    hasMoreCategories: Boolean(categoriesQuery.hasNextPage),
    isFetchingMoreCategories: categoriesQuery.isFetchingNextPage,
    onLoadMoreCategories: handleLoadMoreCategories,
    hasMoreBrands: Boolean(brandsQuery.hasNextPage),
    isFetchingMoreBrands: brandsQuery.isFetchingNextPage,
    onLoadMoreBrands: handleLoadMoreBrands,
    activeFilters,
    activeFilterCount,
    hasSearchOrFilters,
    isFilterSheetOpen,
    isInitialLoading,
    isRefreshing,
    isFetching: productsQuery.isFetching && !productsQuery.isFetchingNextPage,
    isFetchingNextPage: productsQuery.isFetchingNextPage,
    hasNextPage: Boolean(productsQuery.hasNextPage),
    isErrorState,
    errorMessage,
    handlers: {
      handleBack,
      handleSearchChange,
      handleClearSearch,
      handleOpenFilterSheet,
      handleCloseFilterSheet,
      handleApplyFilters,
      handleResetFilters,
      handleClearFiltersOnly: handleResetFilters,
      handleClearAllFiltersAndSearch,
      handleRefresh,
      handleLoadMore,
      handleRetry,
      handleProductPress,
      handleQuickViewProduct,
      handleToggleWishlist,
    },
  };
}
