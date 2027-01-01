import type { FlashListRef } from '@shopify/flash-list';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { type RefObject, useCallback, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { DEFAULT_PAGE_NUMBER } from '@/constants/pagination';
import { mapAdminError, type AdminSelectOption } from '@/features/admin/shared';
import { useCurrentUserQuery } from '@/features/auth';
import { useDirection } from '@/hooks/useDirection';
import { useToast } from '@/hooks/useToast';
import { ROUTES } from '@/navigation/routes';
import { queryKeys } from '@/services/query/query-keys';
import type { AppLanguage } from '@/types/common';
import { formatTimestamp } from '@/utils/format';

import { ADMIN_REVIEWS_PAGINATION, ADMIN_REVIEWS_UI } from '../constants';
import type { ReviewDto } from '../types';
import { useDeleteAdminReviewMutation } from './useAdminReviewsMutations';
import {
  useAdminReviewDetailQuery,
  useAdminReviewsListQuery,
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
  listRef: RefObject<FlashListRef<ReviewDto> | null>;
  reviews: ReviewDto[];
  page: number;
  pageSize: number;
  totalPages: number | undefined;
  totalItems: number | undefined;
  totalCount: number | undefined;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  isFetchingPage: boolean;
  selectedProductId: string;
  selectedProductLabel: string;
  productOptions: AdminSelectOption[];
  isProductsLoading: boolean;
  isFiltered: boolean;
  isInitialLoading: boolean;
  isErrorState: boolean;
  isRefreshing: boolean;
  error: unknown;
  selectedReviewId: string | null;
  selectedReview: ReviewDto | undefined;
  isDetailLoading: boolean;
  isDetailError: boolean;
  detailError: unknown;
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
    onRetryDetail: () => void;
    onRequestDelete: (review: ReviewDto) => void;
    onCancelDelete: () => void;
    onConfirmDelete: () => void;
    onRefresh: () => void;
    onRetry: () => void;
    onPageChange: (nextPage: number) => void;
  };
}

export function useAdminReviewsScreen(): UseAdminReviewsScreenResult {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { language } = useDirection();
  const { notify } = useToast();
  const listRef = useRef<FlashListRef<ReviewDto> | null>(null);

  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedReviewId, setSelectedReviewId] = useState<string | null>(null);
  const [reviewToDelete, setReviewToDelete] = useState<ReviewDto | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const filterKey = selectedProductId;
  const [pagination, setPagination] = useState({ key: filterKey, page: DEFAULT_PAGE_NUMBER });
  const page = pagination.key === filterKey ? pagination.page : DEFAULT_PAGE_NUMBER;

  const currentUserQuery = useCurrentUserQuery();
  const productLookupQuery = useAdminReviewsProductLookupQuery();
  const detailQuery = useAdminReviewDetailQuery(selectedReviewId ?? undefined);

  const queryParams = useMemo(
    () => ({
      page,
      limit: ADMIN_REVIEWS_PAGINATION.DEFAULT_LIMIT,
      ...(selectedProductId ? { product: selectedProductId } : {}),
    }),
    [page, selectedProductId],
  );

  const reviewsQuery = useAdminReviewsListQuery(queryParams);
  const deleteMutation = useDeleteAdminReviewMutation();

  const { refetch } = reviewsQuery;

  const reviews = useMemo(() => reviewsQuery.data?.items ?? [], [reviewsQuery.data?.items]);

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

  const meta = reviewsQuery.data?.meta;
  const totalItems = meta?.totalItems;
  const totalPages = meta?.totalPages;
  const hasNextPage = meta?.hasNextPage ?? false;
  const hasPreviousPage = meta?.hasPreviousPage ?? page > DEFAULT_PAGE_NUMBER;
  const isFetchingPage = reviewsQuery.isPlaceholderData && reviewsQuery.isFetching;
  const isFiltered = selectedProductId.length > 0;
  const selectedProductLabel = isFiltered ? getProductLabel(selectedProductId) : '';
  const isInitialLoading = reviewsQuery.isLoading && !reviewsQuery.data;
  const isErrorState = reviewsQuery.isError && !reviewsQuery.data;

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

  const onSelectProduct = useCallback((productId: string) => {
    const trimmed = productId.trim();
    setSelectedProductId(trimmed);
    setPagination({ key: trimmed, page: DEFAULT_PAGE_NUMBER });
  }, []);

  const onClearProductFilter = useCallback(() => {
    setSelectedProductId('');
    setPagination({ key: '', page: DEFAULT_PAGE_NUMBER });
  }, []);

  const onOpenDetails = useCallback((review: ReviewDto) => {
    setSelectedReviewId(review._id);
  }, []);

  const onCloseDetails = useCallback(() => {
    if (!deleteMutation.isPending) {
      setSelectedReviewId(null);
    }
  }, [deleteMutation.isPending]);

  const onRetryDetail = useCallback(() => {
    void detailQuery.refetch();
  }, [detailQuery]);

  const onRequestDelete = useCallback(
    (review: ReviewDto) => {
      if (!isOwnReview(review)) {
        return;
      }
      setSelectedReviewId(null);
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
    const listTask =
      page !== DEFAULT_PAGE_NUMBER
        ? (setPagination({ key: filterKey, page: DEFAULT_PAGE_NUMBER }),
          scrollToTop(),
          queryClient.invalidateQueries({ queryKey: queryKeys.reviews.adminLists() }))
        : refetch();
    void Promise.allSettled([listTask, productLookupQuery.refetch()]).finally(() => {
      setIsRefreshing(false);
    });
  }, [filterKey, page, productLookupQuery, queryClient, refetch, scrollToTop]);

  const onRetry = useCallback(() => {
    void refetch();
  }, [refetch]);

  const onPageChange = useCallback(
    (nextPage: number) => {
      setPagination({ key: filterKey, page: nextPage });
      scrollToTop();
    },
    [filterKey, scrollToTop],
  );

  return {
    listRef,
    reviews,
    page,
    pageSize: ADMIN_REVIEWS_PAGINATION.DEFAULT_LIMIT,
    totalPages,
    totalItems,
    totalCount: totalItems,
    hasNextPage,
    hasPreviousPage,
    isFetchingPage,
    selectedProductId,
    selectedProductLabel,
    productOptions,
    isProductsLoading: productLookupQuery.isLoading,
    isFiltered,
    isInitialLoading,
    isErrorState,
    isRefreshing,
    error: reviewsQuery.error,
    selectedReviewId,
    selectedReview: detailQuery.data,
    isDetailLoading: detailQuery.isLoading,
    isDetailError: detailQuery.isError,
    detailError: detailQuery.error,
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
      onRetryDetail,
      onRequestDelete,
      onCancelDelete,
      onConfirmDelete,
      onRefresh,
      onRetry,
      onPageChange,
    },
  };
}
