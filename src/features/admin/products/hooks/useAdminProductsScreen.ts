import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { type AdminSelectOption, mapAdminError } from '@/features/admin/shared';
import type { ProductListItemDto } from '@/features/products';
import { useDebounce } from '@/hooks/useDebounce';
import { useToast } from '@/hooks/useToast';
import { adminProductFormRoute } from '@/navigation/routes';

import { ADMIN_PRODUCTS_DEFAULTS } from '../constants';
import type { AdminProductsFilterState } from '../types';
import { useDeleteAdminProductMutation } from './useAdminProductMutations';
import {
  useAdminBrandLookupQuery,
  useAdminCategoryLookupQuery,
  useAdminInfiniteProductsQuery,
} from './useAdminProductsQueries';

export interface UseAdminProductsScreenResult {
  searchInput: string;
  filters: AdminProductsFilterState;
  activeFilterCount: number;
  hasSearchOrFilters: boolean;
  isFilterSheetOpen: boolean;
  items: ProductListItemDto[];
  totalCount: number | undefined;
  categoryOptions: AdminSelectOption[];
  brandOptions: AdminSelectOption[];
  categoryNameById: Readonly<Record<string, string>>;
  brandNameById: Readonly<Record<string, string>>;
  isCategoriesLoading: boolean;
  isBrandsLoading: boolean;
  isInitialLoading: boolean;
  isRefreshing: boolean;
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
  isErrorState: boolean;
  errorMessage: string | undefined;
  productToDelete: ProductListItemDto | null;
  isDeleting: boolean;
  handlers: {
    onChangeSearch: (value: string) => void;
    onClearSearch: () => void;
    onOpenFilters: () => void;
    onCloseFilters: () => void;
    onApplyFilters: (nextFilters: AdminProductsFilterState) => void;
    onResetFilters: () => void;
    onClearAllSearchAndFilters: () => void;
    onRefresh: () => void;
    onLoadMore: () => void;
    onRetry: () => void;
    onAddProduct: () => void;
    onEditProduct: (product: ProductListItemDto) => void;
    onRequestDelete: (product: ProductListItemDto) => void;
    onCancelDelete: () => void;
    onConfirmDelete: () => void;
  };
}

function countActiveFilters(filters: AdminProductsFilterState): number {
  let count = 0;
  if (filters.category) {
    count += 1;
  }
  if (filters.brand) {
    count += 1;
  }
  if (filters.minPrice !== undefined) {
    count += 1;
  }
  if (filters.maxPrice !== undefined) {
    count += 1;
  }
  return count;
}

export function useAdminProductsScreen(): UseAdminProductsScreenResult {
  const router = useRouter();
  const { t } = useTranslation();
  const { notify } = useToast();

  const [searchInput, setSearchInput] = useState('');
  const [filters, setFilters] = useState<AdminProductsFilterState>({});
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<ProductListItemDto | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const debouncedSearch = useDebounce(searchInput, ADMIN_PRODUCTS_DEFAULTS.SEARCH_DEBOUNCE_MS);
  const trimmedSearch = debouncedSearch.trim();

  const productsQuery = useAdminInfiniteProductsQuery({
    limit: ADMIN_PRODUCTS_DEFAULTS.PAGE_LIMIT,
    ...(trimmedSearch ? { search: trimmedSearch } : {}),
    ...(filters.category ? { category: filters.category } : {}),
    ...(filters.brand ? { brand: filters.brand } : {}),
    ...(filters.minPrice !== undefined ? { minPrice: filters.minPrice } : {}),
    ...(filters.maxPrice !== undefined ? { maxPrice: filters.maxPrice } : {}),
  });

  const categoriesQuery = useAdminCategoryLookupQuery();
  const brandsQuery = useAdminBrandLookupQuery();
  const deleteMutation = useDeleteAdminProductMutation();

  const items = useMemo<ProductListItemDto[]>(() => {
    const pages = productsQuery.data?.pages ?? [];
    const seen = new Set<string>();
    const flat: ProductListItemDto[] = [];

    for (const page of pages) {
      for (const item of page.items) {
        if (!seen.has(item._id)) {
          seen.add(item._id);
          flat.push(item);
        }
      }
    }

    return flat;
  }, [productsQuery.data?.pages]);

  const totalCount = productsQuery.data?.pages[0]?.meta.totalItems;

  const { categoryOptions, categoryNameById } = useMemo(() => {
    const options: AdminSelectOption[] = [
      { value: '', label: t('admin.products.filters.allCategories') },
    ];
    const nameMap: Record<string, string> = {};

    for (const category of categoriesQuery.data?.items ?? []) {
      options.push({ value: category._id, label: category.name });
      nameMap[category._id] = category.name;
    }

    return { categoryOptions: options, categoryNameById: nameMap };
  }, [categoriesQuery.data?.items, t]);

  const { brandOptions, brandNameById } = useMemo(() => {
    const options: AdminSelectOption[] = [
      { value: '', label: t('admin.products.filters.allBrands') },
    ];
    const nameMap: Record<string, string> = {};

    for (const brand of brandsQuery.data?.items ?? []) {
      options.push({ value: brand._id, label: brand.name });
      nameMap[brand._id] = brand.name;
    }

    return { brandOptions: options, brandNameById: nameMap };
  }, [brandsQuery.data?.items, t]);

  const activeFilterCount = countActiveFilters(filters);
  const hasSearchOrFilters = trimmedSearch.length > 0 || activeFilterCount > 0;
  const isInitialLoading = productsQuery.isPending && items.length === 0;
  const isErrorState = productsQuery.isError && items.length === 0;
  const errorMessage = productsQuery.isError
    ? mapAdminError(productsQuery.error, t).message
    : undefined;

  const onChangeSearch = useCallback((value: string) => {
    setSearchInput(value);
  }, []);

  const onClearSearch = useCallback(() => {
    setSearchInput('');
  }, []);

  const onOpenFilters = useCallback(() => {
    setIsFilterSheetOpen(true);
  }, []);

  const onCloseFilters = useCallback(() => {
    setIsFilterSheetOpen(false);
  }, []);

  const onApplyFilters = useCallback((nextFilters: AdminProductsFilterState) => {
    setFilters(nextFilters);
    setIsFilterSheetOpen(false);
  }, []);

  const onResetFilters = useCallback(() => {
    setFilters({});
    setIsFilterSheetOpen(false);
  }, []);

  const onClearAllSearchAndFilters = useCallback(() => {
    setSearchInput('');
    setFilters({});
  }, []);

  const onRefresh = useCallback(() => {
    setIsRefreshing(true);
    void productsQuery.refetch().finally(() => {
      setIsRefreshing(false);
    });
  }, [productsQuery]);

  const onLoadMore = useCallback(() => {
    if (productsQuery.hasNextPage && !productsQuery.isFetchingNextPage) {
      void productsQuery.fetchNextPage();
    }
  }, [productsQuery]);

  const onRetry = useCallback(() => {
    void productsQuery.refetch();
  }, [productsQuery]);

  const onAddProduct = useCallback(() => {
    router.push(adminProductFormRoute());
  }, [router]);

  const onEditProduct = useCallback(
    (product: ProductListItemDto) => {
      router.push(adminProductFormRoute(product._id));
    },
    [router],
  );

  const onRequestDelete = useCallback((product: ProductListItemDto) => {
    setProductToDelete(product);
  }, []);

  const onCancelDelete = useCallback(() => {
    if (!deleteMutation.isPending) {
      setProductToDelete(null);
    }
  }, [deleteMutation.isPending]);

  const onConfirmDelete = useCallback(() => {
    if (!productToDelete || deleteMutation.isPending) {
      return;
    }

    const targetId = productToDelete._id;
    void (async () => {
      try {
        await deleteMutation.mutateAsync(targetId);
        setProductToDelete(null);
        notify(t('admin.products.toasts.deleted'), { tone: 'success' });
      } catch (error) {
        const mapped = mapAdminError(error, t);
        notify(mapped.message || t('admin.errors.deleteFailed'), { tone: 'error' });
      }
    })();
  }, [deleteMutation, notify, productToDelete, t]);

  return {
    searchInput,
    filters,
    activeFilterCount,
    hasSearchOrFilters,
    isFilterSheetOpen,
    items,
    totalCount,
    categoryOptions,
    brandOptions,
    categoryNameById,
    brandNameById,
    isCategoriesLoading: categoriesQuery.isPending,
    isBrandsLoading: brandsQuery.isPending,
    isInitialLoading,
    isRefreshing,
    isFetchingNextPage: productsQuery.isFetchingNextPage,
    hasNextPage: Boolean(productsQuery.hasNextPage),
    isErrorState,
    errorMessage,
    productToDelete,
    isDeleting: deleteMutation.isPending,
    handlers: {
      onChangeSearch,
      onClearSearch,
      onOpenFilters,
      onCloseFilters,
      onApplyFilters,
      onResetFilters,
      onClearAllSearchAndFilters,
      onRefresh,
      onLoadMore,
      onRetry,
      onAddProduct,
      onEditProduct,
      onRequestDelete,
      onCancelDelete,
      onConfirmDelete,
    },
  };
}
