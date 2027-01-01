import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { mapAdminError, type AdminSelectOption } from '@/features/admin/shared';
import { useCurrentUserQuery } from '@/features/auth';
import { useDirection } from '@/hooks/useDirection';
import { useToast } from '@/hooks/useToast';
import { ROUTES } from '@/navigation/routes';
import { flattenPaginatedPages, resetInfiniteQueryToFirstPage } from '@/services/query/pagination';
import type { AppLanguage } from '@/types/common';
import { formatTimestamp } from '@/utils/format';

import { ADMIN_REVIEWS_PAGINATION, ADMIN_REVIEWS_UI } from '../constants';
import type { ReviewDto } from '../types';
import { useDeleteAdminReviewMutation } from './useAdminReviewsMutations';
import {
  getAdminInfiniteReviewsQueryKey,
  useAdminInfiniteReviewsQuery,
  useAdminReviewsProductLookupQuery,
} from './useAdminReviewsQueries';

export function getReviewUserId(user: ReviewDto['user'] | undefined): string | undefined {
  if (!user) {
    return undefined;
  }
  return typeof user === 'string' ? user : user._id;
}

export function getReviewAuthorName(user: ReviewDto['user'] | undefined, fallback: string): string {
  if (!user || typeof user === 'string') {
    return fallback;
  }
  return user.name?.trim() || fallback;
}

export function formatReviewShortProductId(productId: string | undefined): string {
  const trimmed = productId?.trim() ?? '';
  if (!trimmed) {
    return '';
  }
  return trimmed.slice(-ADMIN_REVIEWS_UI.SHORT_ID_LENGTH).toUpperCase();
}

export function formatAdminReviewDate(isoDate: string | undefined, language: AppLanguage): string {
  if (!isoDate) {
    return '—';
  }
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

export interface UseAdminReviewsScreenResult {
  reviews: ReviewDto[];
  totalCount: number | undefined;
  selectedProductId: string;
  selectedProductLabel: string;
  productOptions: AdminSelectOption[];
  isProductsLoading: boolean;
  isFiltered: boolean;
  isInitialLoading: boolean;
  isErrorState: boolean;
  isRefreshing: boolean;
  isFetchingNextPage: boolean;
  error: unknown;
  selectedReviewId: string | null;
  reviewToDelete: ReviewDto | null;
  isDeleting: boolean;
  isOwnReview: (review: ReviewDto) => boolean;
  getAuthorName: (review: ReviewDto) => string;
  getProductLabel: (productId: string | undefined) => string;
  getProductTitle: (productId: string | undefined) => string | undefined;
  formatDate: (isoDate: string | undefined) => string;
  handlers: {
    onBack: () => void;
    onSelectProduct: (productId: string) => void;
    onClearProductFilter: () => void;
    onOpenDetails: (review: ReviewDto) => void;
    onCloseDetails: () => void;
    onRequestDelete: (review: ReviewDto) => void;
    onCancelDelete: () => void;
    onConfirmDelete: () => void;
    onRefresh: () => void;
    onRetry: () => void;
    onEndReached: () => void;
  };
}

export function useAdminReviewsScreen(): UseAdminReviewsScreenResult {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { language } = useDirection();
  const { notify } = useToast();

  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedReviewId, setSelectedReviewId] = useState<string | null>(null);
  const [reviewToDelete, setReviewToDelete] = useState<ReviewDto | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const currentUserQuery = useCurrentUserQuery();
  const productLookupQuery = useAdminReviewsProductLookupQuery();

  const queryParams = useMemo(
    () => ({
      limit: ADMIN_REVIEWS_PAGINATION.DEFAULT_LIMIT,
      ...(selectedProductId ? { product: selectedProductId } : {}),
    }),
    [selectedProductId],
  );

  const reviewsQuery = useAdminInfiniteReviewsQuery(queryParams);
  const deleteMutation = useDeleteAdminReviewMutation();

  const { refetch, fetchNextPage, hasNextPage, isFetchingNextPage } = reviewsQuery;

  const reviews = useMemo(
    () => flattenPaginatedPages(reviewsQuery.data?.pages, (review) => review._id),
    [reviewsQuery.data?.pages],
  );

  const productTitleMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const product of productLookupQuery.data?.items ?? []) {
      const title = product.title?.trim();
      if (product._id && title) {
        map.set(product._id, title);
      }
    }
    return map;
  }, [productLookupQuery.data?.items]);

  const productOptions = useMemo<AdminSelectOption[]>(() => {
    const allOption: AdminSelectOption = {
      value: '',
      label: t('admin.reviews.filters.allProducts'),
    };
    const items = (productLookupQuery.data?.items ?? []).map((product) => ({
      value: product._id,
      label: product.title,
    }));
    return [allOption, ...items];
  }, [productLookupQuery.data?.items, t]);

  const getProductTitle = useCallback(
    (productId: string | undefined): string | undefined => {
      const trimmed = productId?.trim();
      if (!trimmed) {
        return undefined;
      }
      return productTitleMap.get(trimmed);
    },
    [productTitleMap],
  );

  const getProductLabel = useCallback(
    (productId: string | undefined): string => {
      const title = getProductTitle(productId);
      if (title) {
        return title;
      }
      const shortId = formatReviewShortProductId(productId);
      if (!shortId) {
        return '—';
      }
      return t('admin.reviews.card.productPrefix', { id: shortId });
    },
    [getProductTitle, t],
  );

  const currentUserId = currentUserQuery.data?._id;

  const isOwnReview = useCallback(
    (review: ReviewDto): boolean => {
      if (!currentUserId) {
        return false;
      }
      return getReviewUserId(review.user) === currentUserId;
    },
    [currentUserId],
  );

  const getAuthorName = useCallback(
    (review: ReviewDto): string =>
      getReviewAuthorName(review.user, t('admin.reviews.card.unknownAuthor')),
    [t],
  );

  const formatDate = useCallback(
    (isoDate: string | undefined): string => formatAdminReviewDate(isoDate, language),
    [language],
  );

  const totalCount = reviewsQuery.data?.pages[0]?.meta.totalItems;
  const isFiltered = selectedProductId.length > 0;
  const selectedProductLabel = isFiltered ? getProductLabel(selectedProductId) : '';
  const isInitialLoading = reviewsQuery.isLoading && reviews.length === 0;
  const isErrorState = reviewsQuery.isError && reviews.length === 0;

  const onBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.ADMIN);
  }, [router]);

  const onSelectProduct = useCallback((productId: string) => {
    setSelectedProductId(productId.trim());
  }, []);

  const onClearProductFilter = useCallback(() => {
    setSelectedProductId('');
  }, []);

  const onOpenDetails = useCallback((review: ReviewDto) => {
    setSelectedReviewId(review._id);
  }, []);

  const onCloseDetails = useCallback(() => {
    if (!deleteMutation.isPending) {
      setSelectedReviewId(null);
    }
  }, [deleteMutation.isPending]);

  const onRequestDelete = useCallback(
    (review: ReviewDto) => {
      if (!isOwnReview(review)) {
        return;
      }
      setReviewToDelete(review);
    },
    [isOwnReview],
  );

  const onCancelDelete = useCallback(() => {
    if (!deleteMutation.isPending) {
      setReviewToDelete(null);
    }
  }, [deleteMutation.isPending]);

  const onConfirmDelete = useCallback(() => {
    if (!reviewToDelete || deleteMutation.isPending) {
      return;
    }

    const targetId = reviewToDelete._id;
    const productId = reviewToDelete.product;

    void deleteMutation
      .mutateAsync({ reviewId: targetId, productId })
      .then(() => {
        setReviewToDelete(null);
        setSelectedReviewId((current) => (current === targetId ? null : current));
        notify(t('admin.reviews.toasts.deletedSuccess'), { tone: 'success' });
      })
      .catch((deleteError: unknown) => {
        const mapped = mapAdminError(deleteError, t);
        setReviewToDelete(null);
        notify(mapped.message, { tone: 'error' });
      });
  }, [deleteMutation, notify, reviewToDelete, t]);

  const onRefresh = useCallback(() => {
    setIsRefreshing(true);
    void Promise.allSettled([
      resetInfiniteQueryToFirstPage(queryClient, getAdminInfiniteReviewsQueryKey(queryParams)),
      productLookupQuery.refetch(),
    ]).finally(() => {
      setIsRefreshing(false);
    });
  }, [productLookupQuery, queryClient, queryParams]);

  const onRetry = useCallback(() => {
    void refetch();
  }, [refetch]);

  const onEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  return {
    reviews,
    totalCount,
    selectedProductId,
    selectedProductLabel,
    productOptions,
    isProductsLoading: productLookupQuery.isLoading,
    isFiltered,
    isInitialLoading,
    isErrorState,
    isRefreshing,
    isFetchingNextPage,
    error: reviewsQuery.error,
    selectedReviewId,
    reviewToDelete,
    isDeleting: deleteMutation.isPending,
    isOwnReview,
    getAuthorName,
    getProductLabel,
    getProductTitle,
    formatDate,
    handlers: {
      onBack,
      onSelectProduct,
      onClearProductFilter,
      onOpenDetails,
      onCloseDetails,
      onRequestDelete,
      onCancelDelete,
      onConfirmDelete,
      onRefresh,
      onRetry,
      onEndReached,
    },
  };
}
