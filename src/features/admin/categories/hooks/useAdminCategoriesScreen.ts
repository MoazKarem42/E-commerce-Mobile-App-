import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { DEFAULT_PAGE_LIMIT } from '@/constants/pagination';
import { getSingleParam, mapAdminError } from '@/features/admin/shared';
import { useDebounce } from '@/hooks/useDebounce';
import { useToast } from '@/hooks/useToast';
import { adminCategoryFormRoute } from '@/navigation/routes';

import { ADMIN_CATEGORIES_LIMITS } from '../constants';
import {
  type AdminCategoryTab,
  type AdminSubCategoryDto,
  type CategoryDto,
  type DeleteCategoryTarget,
  resolveSubCategoryParentName,
} from '../types';
import {
  useAdminCategoryOptionsQuery,
  useAdminInfiniteCategoriesQuery,
  useAdminInfiniteSubCategoriesQuery,
} from './useAdminCategoriesQueries';
import {
  useDeleteCategoryMutation,
  useDeleteSubCategoryMutation,
} from './useAdminCategoryMutations';

export type AdminCategoryListItem =
  | { type: 'category'; item: CategoryDto }
  | { type: 'subcategory'; item: AdminSubCategoryDto; parentName?: string };

export interface UseAdminCategoriesScreenResult {
  activeTab: AdminCategoryTab;
  items: AdminCategoryListItem[];
  categoriesCount: number | undefined;
  subCategoriesCount: number | undefined;
  searchQuery: string;
  isSearching: boolean;
  isInitialLoading: boolean;
  isErrorState: boolean;
  isRefreshing: boolean;
  isSearchUpdating: boolean;
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
  error: unknown;
  deleteTarget: DeleteCategoryTarget | null;
  isDeleting: boolean;
  handlers: {
    onTabChange: (tab: AdminCategoryTab) => void;
    onSearchChange: (text: string) => void;
    onClearSearch: () => void;
    onAdd: () => void;
    onEditCategory: (item: CategoryDto) => void;
    onEditSubCategory: (item: AdminSubCategoryDto) => void;
    onRequestDeleteCategory: (item: CategoryDto) => void;
    onRequestDeleteSubCategory: (item: AdminSubCategoryDto) => void;
    onCancelDelete: () => void;
    onConfirmDelete: () => void;
    onRefresh: () => Promise<void>;
    onRetry: () => void;
    onEndReached: () => void;
  };
}

export function useAdminCategoriesScreen(): UseAdminCategoriesScreenResult {
  const router = useRouter();
  const { t } = useTranslation();
  const { notify } = useToast();
  const params = useLocalSearchParams<{ type?: string | string[] }>();
  const initialTab: AdminCategoryTab =
    getSingleParam(params.type) === 'subcategory' ? 'subcategory' : 'category';

  const [activeTab, setActiveTab] = useState<AdminCategoryTab>(initialTab);
  const [searchByTab, setSearchByTab] = useState<Record<AdminCategoryTab, string>>({
    category: '',
    subcategory: '',
  });
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DeleteCategoryTarget | null>(null);

  const searchQuery = searchByTab[activeTab];
  const debouncedCategorySearch = useDebounce(
    searchByTab.category.trim(),
    ADMIN_CATEGORIES_LIMITS.SEARCH_DEBOUNCE_MS,
  );
  const debouncedSubCategorySearch = useDebounce(
    searchByTab.subcategory.trim(),
    ADMIN_CATEGORIES_LIMITS.SEARCH_DEBOUNCE_MS,
  );

  const categoriesQuery = useAdminInfiniteCategoriesQuery({
    limit: DEFAULT_PAGE_LIMIT,
    search: debouncedCategorySearch || undefined,
  });

  const subCategoriesQuery = useAdminInfiniteSubCategoriesQuery({
    limit: DEFAULT_PAGE_LIMIT,
    search: debouncedSubCategorySearch || undefined,
  });

  // Loaded when viewing subcategories so parent names resolve even beyond page 1.
  const categoryOptionsQuery = useAdminCategoryOptionsQuery({
    enabled: activeTab === 'subcategory',
  });

  const deleteCategoryMutation = useDeleteCategoryMutation();
  const deleteSubCategoryMutation = useDeleteSubCategoryMutation();

  const categories = useMemo(
    () => categoriesQuery.data?.pages.flatMap((page) => page.items) ?? [],
    [categoriesQuery.data?.pages],
  );

  const subCategories = useMemo(
    () => subCategoriesQuery.data?.pages.flatMap((page) => page.items) ?? [],
    [subCategoriesQuery.data?.pages],
  );

  const categoryLookup = useMemo(() => {
    const map = new Map<string, CategoryDto>();
    for (const category of categories) {
      map.set(category._id, category);
    }
    for (const category of categoryOptionsQuery.data?.items ?? []) {
      map.set(category._id, category);
    }
    return map;
  }, [categories, categoryOptionsQuery.data?.items]);

  const items = useMemo<AdminCategoryListItem[]>(() => {
    if (activeTab === 'category') {
      return categories.map((item) => ({ type: 'category', item }));
    }
    return subCategories.map((item) => ({
      type: 'subcategory',
      item,
      parentName: resolveSubCategoryParentName(item.category, categoryLookup),
    }));
  }, [activeTab, categories, categoryLookup, subCategories]);

  const activeQuery = activeTab === 'category' ? categoriesQuery : subCategoriesQuery;
  const activeDebouncedSearch =
    activeTab === 'category' ? debouncedCategorySearch : debouncedSubCategorySearch;
  const isSearching = searchQuery.trim().length > 0 || activeDebouncedSearch.length > 0;
  const isInitialLoading = activeQuery.isPending && items.length === 0;
  const isErrorState = activeQuery.isError && items.length === 0;
  const isSearchUpdating =
    !isRefreshing &&
    !activeQuery.isFetchingNextPage &&
    (searchQuery.trim() !== activeDebouncedSearch || activeQuery.isFetching);
  const isDeleting = deleteCategoryMutation.isPending || deleteSubCategoryMutation.isPending;

  const categoriesCount = categoriesQuery.data?.pages[0]?.meta.totalItems;
  const subCategoriesCount = subCategoriesQuery.data?.pages[0]?.meta.totalItems;

  const onTabChange = useCallback((tab: AdminCategoryTab) => {
    setActiveTab(tab);
  }, []);

  const onSearchChange = useCallback(
    (text: string) => {
      setSearchByTab((prev) => ({
        ...prev,
        [activeTab]: text,
      }));
    },
    [activeTab],
  );

  const onClearSearch = useCallback(() => {
    setSearchByTab((prev) => ({
      ...prev,
      [activeTab]: '',
    }));
  }, [activeTab]);

  const onAdd = useCallback(() => {
    router.push(adminCategoryFormRoute({ type: activeTab }));
  }, [activeTab, router]);

  const onEditCategory = useCallback(
    (item: CategoryDto) => {
      router.push(adminCategoryFormRoute({ id: item._id, type: 'category' }));
    },
    [router],
  );

  const onEditSubCategory = useCallback(
    (item: AdminSubCategoryDto) => {
      router.push(adminCategoryFormRoute({ id: item._id, type: 'subcategory' }));
    },
    [router],
  );

  const onRequestDeleteCategory = useCallback((item: CategoryDto) => {
    setDeleteTarget({ type: 'category', id: item._id, name: item.name });
  }, []);

  const onRequestDeleteSubCategory = useCallback((item: AdminSubCategoryDto) => {
    setDeleteTarget({ type: 'subcategory', id: item._id, name: item.name });
  }, []);

  const onCancelDelete = useCallback(() => {
    if (!isDeleting) {
      setDeleteTarget(null);
    }
  }, [isDeleting]);

  const onConfirmDelete = useCallback(() => {
    if (!deleteTarget || isDeleting) {
      return;
    }

    const execute = async () => {
      try {
        if (deleteTarget.type === 'category') {
          await deleteCategoryMutation.mutateAsync(deleteTarget.id);
          notify(t('admin.categories.toasts.categoryDeleted'), { tone: 'success' });
        } else {
          await deleteSubCategoryMutation.mutateAsync(deleteTarget.id);
          notify(t('admin.categories.toasts.subCategoryDeleted'), { tone: 'success' });
        }
        setDeleteTarget(null);
      } catch (deleteError) {
        const mapped = mapAdminError(deleteError, t);
        const fallback = t('admin.errors.deleteFailed');
        const message = mapped.message || fallback;
        notify(message, { tone: 'error' });
        setDeleteTarget(null);
      }
    };

    void execute();
  }, [deleteCategoryMutation, deleteSubCategoryMutation, deleteTarget, isDeleting, notify, t]);

  const onRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      if (activeTab === 'category') {
        await categoriesQuery.refetch();
      } else {
        await Promise.all([subCategoriesQuery.refetch(), categoryOptionsQuery.refetch()]);
      }
    } finally {
      setIsRefreshing(false);
    }
  }, [activeTab, categoriesQuery, categoryOptionsQuery, subCategoriesQuery]);

  const onRetry = useCallback(() => {
    void activeQuery.refetch();
  }, [activeQuery]);

  const onEndReached = useCallback(() => {
    if (activeQuery.hasNextPage && !activeQuery.isFetchingNextPage && !activeQuery.isError) {
      void activeQuery.fetchNextPage();
    }
  }, [activeQuery]);

  return {
    activeTab,
    items,
    categoriesCount,
    subCategoriesCount,
    searchQuery,
    isSearching,
    isInitialLoading,
    isErrorState,
    isRefreshing,
    isSearchUpdating,
    isFetchingNextPage: activeQuery.isFetchingNextPage,
    hasNextPage: Boolean(activeQuery.hasNextPage),
    error: activeQuery.error,
    deleteTarget,
    isDeleting,
    handlers: {
      onTabChange,
      onSearchChange,
      onClearSearch,
      onAdd,
      onEditCategory,
      onEditSubCategory,
      onRequestDeleteCategory,
      onRequestDeleteSubCategory,
      onCancelDelete,
      onConfirmDelete,
      onRefresh,
      onRetry,
      onEndReached,
    },
  };
}
