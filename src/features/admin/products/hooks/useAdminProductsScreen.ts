import type { FlashListRef } from '@shopify/flash-list';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { type RefObject, useCallback, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { DEFAULT_PAGE_NUMBER } from '@/constants/pagination';
import { type AdminSelectOption, mapAdminError } from '@/features/admin/shared';
import type { ProductListItemDto } from '@/features/products';
import { useDebounce } from '@/hooks/useDebounce';
import { useToast } from '@/hooks/useToast';
import { adminProductFormRoute } from '@/navigation/routes';
import { queryKeys } from '@/services/query/query-keys';

import { ADMIN_PRODUCTS_DEFAULTS } from '../constants';
import type { AdminProductsFilterState } from '../types';
import { useDeleteAdminProductMutation } from './useAdminProductMutations';
import {
  useAdminBrandLookupQuery,
  useAdminCategoryLookupQuery,
  useAdminProductsListQuery,
} from './useAdminProductsQueries';

export interface UseAdminProductsScreenResult {
  listRef: RefObject<FlashListRef<ProductListItemDto> | null>;
  searchInput: string;
  filters: AdminProductsFilterState;
  activeFilterCount: number;
  hasSearchOrFilters: boolean;
  isFilterSheetOpen: boolean;
  items: ProductListItemDto[];
  page: number;
  pageSize: number;
  totalPages: number | undefined;
  totalItems: number | undefined;
  totalCount: number | undefined;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  isFetchingPage: boolean;
  categoryOptions: AdminSelectOption[];
  brandOptions: AdminSelectOption[];
  categoryNameById: Readonly<Record<string, string>>;
  brandNameById: Readonly<Record<string, string>>;
  isCategoriesLoading: boolean;
  isBrandsLoading: boolean;
  isInitialLoading: boolean;
  isRefreshing: boolean;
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
    onPageChange: (nextPage: number) => void;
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
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { notify } = useToast();
  const listRef = useRef<FlashListRef<ProductListItemDto> | null>(null);

  const [searchInput, setSearchInput] = useState('');
  const [filters, setFilters] = useState<AdminProductsFilterState>({});
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<ProductListItemDto | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const debouncedSearch = useDebounce(searchInput, ADMIN_PRODUCTS_DEFAULTS.SEARCH_DEBOUNCE_MS);
  const trimmedSearch = debouncedSearch.trim();
  const filterKey = `${trimmedSearch}|${filters.category ?? ''}|${filters.brand ?? ''}|${filters.minPrice ?? ''}|${filters.maxPrice ?? ''}`;
  const [pagination, setPagination] = useState({ key: filterKey, page: DEFAULT_PAGE_NUMBER });
  const page = pagination.key === filterKey ? pagination.page : DEFAULT_PAGE_NUMBER;

  const productsQuery = useAdminProductsListQuery({
    page,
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

  const items = useMemo(() => productsQuery.data?.items ?? [], [productsQuery.data?.items]);
  const meta = productsQuery.data?.meta;
  const totalItems = meta?.totalItems;
  const totalPages = meta?.totalPages;
  const hasNextPage = meta?.hasNextPage ?? false;
  const hasPreviousPage = meta?.hasPreviousPage ?? page > DEFAULT_PAGE_NUMBER;
  const isFetchingPage = productsQuery.isPlaceholderData && productsQuery.isFetching;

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
  const isInitialLoading = productsQuery.isPending && !productsQuery.data;
  const isErrorState = productsQuery.isError && !productsQuery.data;
  const errorMessage = productsQuery.isError
    ? mapAdminError(productsQuery.error, t).message
    : undefined;

  const scrollToTop = useCallback(() => {
    listRef.current?.scrollToOffset({ offset: 0, animated: true });
  }, []);

  const onChangeSearch = useCallback((value: string) => {
    setSearchInput(value);
  }, []);

  const onClearSearch = useCallback(() => {
    setSearchInput('');
    setPagination({
      key: `|${filters.category ?? ''}|${filters.brand ?? ''}|${filters.minPrice ?? ''}|${filters.maxPrice ?? ''}`,
      page: DEFAULT_PAGE_NUMBER,
    });
  }, [filters.brand, filters.category, filters.maxPrice, filters.minPrice]);

  const onOpenFilters = useCallback(() => {
    setIsFilterSheetOpen(true);
  }, []);

  const onCloseFilters = useCallback(() => {
    setIsFilterSheetOpen(false);
  }, []);

  const onApplyFilters = useCallback(
    (nextFilters: AdminProductsFilterState) => {
      setFilters(nextFilters);
      setPagination({
        key: `${trimmedSearch}|${nextFilters.category ?? ''}|${nextFilters.brand ?? ''}|${nextFilters.minPrice ?? ''}|${nextFilters.maxPrice ?? ''}`,
        page: DEFAULT_PAGE_NUMBER,
      });
      setIsFilterSheetOpen(false);
    },
    [trimmedSearch],
  );

  const onResetFilters = useCallback(() => {
    setFilters({});
    setPagination({ key: `${trimmedSearch}||||`, page: DEFAULT_PAGE_NUMBER });
    setIsFilterSheetOpen(false);
  }, [trimmedSearch]);

  const onClearAllSearchAndFilters = useCallback(() => {
    setSearchInput('');
    setFilters({});
    setPagination({ key: '||||', page: DEFAULT_PAGE_NUMBER });
  }, []);

  const onRefresh = useCallback(() => {
    setIsRefreshing(true);
    const task =
      page !== DEFAULT_PAGE_NUMBER
        ? (setPagination({ key: filterKey, page: DEFAULT_PAGE_NUMBER }),
          scrollToTop(),
          queryClient.invalidateQueries({ queryKey: queryKeys.products.lists() }))
        : productsQuery.refetch();
    void task.finally(() => {
      setIsRefreshing(false);
    });
  }, [filterKey, page, productsQuery, queryClient, scrollToTop]);

  const onPageChange = useCallback(
    (nextPage: number) => {
      setPagination({ key: filterKey, page: nextPage });
      scrollToTop();
    },
    [filterKey, scrollToTop],
  );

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
    listRef,
    searchInput,
    filters,
    activeFilterCount,
    hasSearchOrFilters,
    isFilterSheetOpen,
    items,
    page,
    pageSize: ADMIN_PRODUCTS_DEFAULTS.PAGE_LIMIT,
    totalPages,
    totalItems,
    totalCount: totalItems,
    hasNextPage,
    hasPreviousPage,
    isFetchingPage,
    categoryOptions,
    brandOptions,
    categoryNameById,
    brandNameById,
    isCategoriesLoading: categoriesQuery.isPending,
    isBrandsLoading: brandsQuery.isPending,
    isInitialLoading,
    isRefreshing,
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
      onPageChange,
      onRetry,
      onAddProduct,
      onEditProduct,
      onRequestDelete,
      onCancelDelete,
      onConfirmDelete,
    },
  };
}
