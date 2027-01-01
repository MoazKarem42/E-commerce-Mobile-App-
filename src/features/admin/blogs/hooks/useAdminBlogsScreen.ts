import type { FlashListRef } from '@shopify/flash-list';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { type RefObject, useCallback, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { mapAdminError } from '@/features/admin/shared';
import { formatBlogDate } from '@/features/blogs';
import { useDebounce } from '@/hooks/useDebounce';
import { useDirection } from '@/hooks/useDirection';
import { useToast } from '@/hooks/useToast';
import { adminBlogFormRoute, ROUTES } from '@/navigation/routes';

import { ADMIN_BLOGS_ALL_CATEGORY_KEY, ADMIN_BLOGS_PAGINATION } from '../constants';
import type { BlogCategoryChip, BlogDto } from '../types';
import { useDeleteAdminBlogMutation } from './useAdminBlogMutations';
import {
  getAdminBlogsListQueryKey,
  useAdminBlogCategoriesQuery,
  useAdminBlogsQuery,
} from './useAdminBlogsQueries';

export interface UseAdminBlogsScreenResult {
  listRef: RefObject<FlashListRef<BlogDto> | null>;
  articles: BlogDto[];
  categoryChips: BlogCategoryChip[];
  page: number;
  pageSize: number;
  totalPages: number | undefined;
  totalCount: number | undefined;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  searchQuery: string;
  selectedCategory: string | null;
  hasActiveFilters: boolean;
  isInitialLoading: boolean;
  isErrorState: boolean;
  isRefreshing: boolean;
  isFetchingPage: boolean;
  error: unknown;
  blogToDelete: BlogDto | null;
  isDeleting: boolean;
  formatDate: (isoDate: string) => string;
  handlers: {
    onBack: () => void;
    onSearchChange: (text: string) => void;
    onClearSearch: () => void;
    onSelectCategory: (category: string | null) => void;
    onClearFilters: () => void;
    onPageChange: (nextPage: number) => void;
    onAddBlog: () => void;
    onEditBlog: (blog: BlogDto) => void;
    onRequestDelete: (blog: BlogDto) => void;
    onCancelDelete: () => void;
    onConfirmDelete: () => void;
    onRefresh: () => void;
    onRetry: () => void;
  };
}

export function useAdminBlogsScreen(): UseAdminBlogsScreenResult {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { language } = useDirection();
  const { notify } = useToast();

  const listRef = useRef<FlashListRef<BlogDto> | null>(null);
  const [page, setPage] = useState<number>(ADMIN_BLOGS_PAGINATION.INITIAL_PAGE);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [blogToDelete, setBlogToDelete] = useState<BlogDto | null>(null);

  const debouncedSearch = useDebounce(
    searchQuery.trim(),
    ADMIN_BLOGS_PAGINATION.SEARCH_DEBOUNCE_MS,
  );

  const queryParams = useMemo(
    () => ({
      page,
      limit: ADMIN_BLOGS_PAGINATION.DEFAULT_LIMIT,
      search: debouncedSearch || undefined,
      category: selectedCategory ?? undefined,
    }),
    [debouncedSearch, page, selectedCategory],
  );

  const blogsQuery = useAdminBlogsQuery(queryParams);
  const categoriesSeedQuery = useAdminBlogCategoriesQuery();
  const deleteMutation = useDeleteAdminBlogMutation();

  const articles = useMemo(() => blogsQuery.data?.items ?? [], [blogsQuery.data?.items]);
  const seedArticles = categoriesSeedQuery.data?.items;
  const meta = blogsQuery.data?.meta;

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
        key: ADMIN_BLOGS_ALL_CATEGORY_KEY,
        label: t('admin.blogs.allCategories'),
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

  const hasActiveFilters = Boolean(searchQuery.trim() || selectedCategory);
  const isInitialLoading = blogsQuery.isLoading && articles.length === 0;
  const isErrorState = blogsQuery.isError && articles.length === 0;
  const isFetchingPage = blogsQuery.isFetching && !blogsQuery.isLoading && !isRefreshing;

  const formatDate = useCallback(
    (isoDate: string) => formatBlogDate(isoDate, language),
    [language],
  );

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
    setPage(ADMIN_BLOGS_PAGINATION.INITIAL_PAGE);
  }, []);

  const onClearSearch = useCallback(() => {
    setSearchQuery('');
    setPage(ADMIN_BLOGS_PAGINATION.INITIAL_PAGE);
  }, []);

  const onSelectCategory = useCallback(
    (category: string | null) => {
      setSelectedCategory(category);
      setPage(ADMIN_BLOGS_PAGINATION.INITIAL_PAGE);
      scrollToTop();
    },
    [scrollToTop],
  );

  const onClearFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedCategory(null);
    setPage(ADMIN_BLOGS_PAGINATION.INITIAL_PAGE);
    scrollToTop();
  }, [scrollToTop]);

  const onPageChange = useCallback(
    (nextPage: number) => {
      const safePage = Math.max(ADMIN_BLOGS_PAGINATION.INITIAL_PAGE, nextPage);
      if (safePage === page) {
        return;
      }
      setPage(safePage);
      scrollToTop();
    },
    [page, scrollToTop],
  );

  const onAddBlog = useCallback(() => {
    router.push(adminBlogFormRoute());
  }, [router]);

  const onEditBlog = useCallback(
    (blog: BlogDto) => {
      router.push(adminBlogFormRoute(blog._id));
    },
    [router],
  );

  const onRequestDelete = useCallback((blog: BlogDto) => {
    setBlogToDelete(blog);
  }, []);

  const onCancelDelete = useCallback(() => {
    if (!deleteMutation.isPending) {
      setBlogToDelete(null);
    }
  }, [deleteMutation.isPending]);

  const onConfirmDelete = useCallback(() => {
    if (!blogToDelete || deleteMutation.isPending) {
      return;
    }

    const target = blogToDelete;
    const shouldStepBack = articles.length === 1 && page > ADMIN_BLOGS_PAGINATION.INITIAL_PAGE;

    void deleteMutation
      .mutateAsync({ id: target._id, slug: target.slug })
      .then(() => {
        setBlogToDelete(null);
        if (shouldStepBack) {
          setPage((current) => Math.max(ADMIN_BLOGS_PAGINATION.INITIAL_PAGE, current - 1));
        }
        notify(t('admin.blogs.toasts.deleted'), { tone: 'success' });
      })
      .catch((deleteError: unknown) => {
        const mapped = mapAdminError(deleteError, t);
        setBlogToDelete(null);
        notify(mapped.message, { tone: 'error' });
      });
  }, [articles.length, blogToDelete, deleteMutation, notify, page, t]);

  const onRefresh = useCallback(() => {
    setIsRefreshing(true);
    const firstPageKey = getAdminBlogsListQueryKey({
      page: ADMIN_BLOGS_PAGINATION.INITIAL_PAGE,
      limit: ADMIN_BLOGS_PAGINATION.DEFAULT_LIMIT,
      search: debouncedSearch || undefined,
      category: selectedCategory ?? undefined,
    });
    setPage(ADMIN_BLOGS_PAGINATION.INITIAL_PAGE);
    void Promise.all([
      queryClient.refetchQueries({ queryKey: firstPageKey, exact: true }),
      categoriesSeedQuery.refetch(),
    ]).finally(() => {
      setIsRefreshing(false);
    });
  }, [categoriesSeedQuery, debouncedSearch, queryClient, selectedCategory]);

  const onRetry = useCallback(() => {
    void blogsQuery.refetch();
  }, [blogsQuery]);

  return {
    listRef,
    articles,
    categoryChips,
    page,
    pageSize: meta?.limit ?? ADMIN_BLOGS_PAGINATION.DEFAULT_LIMIT,
    totalPages: meta?.totalPages,
    totalCount: meta?.totalItems,
    hasNextPage: meta?.hasNextPage ?? false,
    hasPreviousPage: meta?.hasPreviousPage ?? page > ADMIN_BLOGS_PAGINATION.INITIAL_PAGE,
    searchQuery,
    selectedCategory,
    hasActiveFilters,
    isInitialLoading,
    isErrorState,
    isRefreshing,
    isFetchingPage,
    error: blogsQuery.error,
    blogToDelete,
    isDeleting: deleteMutation.isPending,
    formatDate,
    handlers: {
      onBack,
      onSearchChange,
      onClearSearch,
      onSelectCategory,
      onClearFilters,
      onPageChange,
      onAddBlog,
      onEditBlog,
      onRequestDelete,
      onCancelDelete,
      onConfirmDelete,
      onRefresh,
      onRetry,
    },
  };
}
