import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { useCurrentUserQuery } from '@/features/auth';
import { useProductDetailQuery } from '@/features/products';
import { useDirection } from '@/hooks/useDirection';
import { useToast } from '@/hooks/useToast';
import { getProductReviewsRoute, ROUTES } from '@/navigation/routes';
import { useAuthSession } from '@/navigation/useAuthSession';
import { flattenPaginatedPages, resetInfiniteQueryToFirstPage } from '@/services/query/pagination';
import { queryKeys } from '@/services/query/query-keys';
import type { AppLanguage } from '@/types/common';
import { formatTimestamp } from '@/utils/format';

import { REVIEWS_LIMITS } from '../constants';
import { type ReviewFormValues, reviewFormSchema } from '../schemas';
import { mapReviewsApiError } from '../services';
import type { ReviewDto } from '../types';
import { useProductReviewsInfiniteQuery } from './useProductReviewsInfiniteQuery';
import {
  useCreateReviewMutation,
  useDeleteReviewMutation,
  useUpdateReviewMutation,
} from './useReviewMutations';

const REVIEW_FORM_FIELDS = new Set<keyof ReviewFormValues>(['rating', 'review']);

function getSingleParam(value: string | string[] | undefined): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  const trimmed = raw?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : undefined;
}

function getReviewUserId(user: ReviewDto['user']): string {
  return typeof user === 'string' ? user : user._id;
}

function getReviewAuthorName(user: ReviewDto['user'], fallback: string): string {
  if (typeof user === 'string') {
    return fallback;
  }
  return user.name?.trim() || fallback;
}

function formatReviewDate(isoDate: string | undefined, language: AppLanguage): string {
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

export function useProductReviewsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { language } = useDirection();
  const { notify } = useToast();
  const { isAuthenticated, setPendingRedirect } = useAuthSession();

  const params = useLocalSearchParams<{ productId?: string | string[] }>();
  const productId = getSingleParam(params.productId);

  const productQuery = useProductDetailQuery(productId);
  const reviewsQuery = useProductReviewsInfiniteQuery(productId, REVIEWS_LIMITS.PAGE_LIMIT);
  const currentUserQuery = useCurrentUserQuery({ enabled: isAuthenticated });

  const createReviewMutation = useCreateReviewMutation();
  const updateReviewMutation = useUpdateReviewMutation();
  const deleteReviewMutation = useDeleteReviewMutation();

  const [isSheetVisible, setIsSheetVisible] = useState(false);
  const [editingReview, setEditingReview] = useState<ReviewDto | null>(null);
  const [reviewToDelete, setReviewToDelete] = useState<ReviewDto | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { control, handleSubmit, reset, setError } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewFormSchema),
    defaultValues: {
      rating: 0,
      review: '',
    },
  });

  const reviews = useMemo(
    () => flattenPaginatedPages(reviewsQuery.data?.pages, (review) => review._id),
    [reviewsQuery.data?.pages],
  );

  const currentUserId = isAuthenticated ? currentUserQuery.data?._id : undefined;

  const myReview = useMemo(() => {
    if (!currentUserId) {
      return null;
    }
    return reviews.find((item) => getReviewUserId(item.user) === currentUserId) ?? null;
  }, [currentUserId, reviews]);

  const product = productQuery.data;
  const totalReviews =
    reviewsQuery.data?.pages[0]?.meta.totalItems ?? product?.ratingsQuantity ?? reviews.length;
  const averageRating = product?.ratingsAverage ?? 0;

  const isOwnReview = useCallback(
    (review: ReviewDto) => Boolean(currentUserId && getReviewUserId(review.user) === currentUserId),
    [currentUserId],
  );

  const getAuthorDisplayName = useCallback(
    (review: ReviewDto) => {
      const baseName = getReviewAuthorName(review.user, t('reviews.title'));
      return isOwnReview(review) ? `${baseName} (${t('reviews.youLabel')})` : baseName;
    },
    [isOwnReview, t],
  );

  const formatDate = useCallback(
    (isoDate: string | undefined) => formatReviewDate(isoDate, language),
    [language],
  );

  const redirectToLogin = useCallback(() => {
    if (!productId) {
      router.push(ROUTES.AUTH_LOGIN as Href);
      return;
    }
    const returnTo = getProductReviewsRoute(productId);
    setPendingRedirect(returnTo);
    router.push({ pathname: ROUTES.AUTH_LOGIN, params: { returnTo } });
  }, [productId, router, setPendingRedirect]);

  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.PRODUCTS as Href);
  }, [router]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const trimmedId = productId?.trim() ?? '';
      await Promise.allSettled([
        productQuery.refetch(),
        trimmedId.length > 0
          ? resetInfiniteQueryToFirstPage(
              queryClient,
              queryKeys.reviews.infiniteByProduct(trimmedId, REVIEWS_LIMITS.PAGE_LIMIT),
            )
          : reviewsQuery.refetch(),
      ]);
    } finally {
      setIsRefreshing(false);
    }
  }, [productId, productQuery, queryClient, reviewsQuery]);

  const handleRetry = useCallback(() => {
    void handleRefresh();
  }, [handleRefresh]);

  const handleLoadMore = useCallback(() => {
    if (reviewsQuery.hasNextPage && !reviewsQuery.isFetchingNextPage) {
      void reviewsQuery.fetchNextPage();
    }
  }, [reviewsQuery]);

  const clearServerError = useCallback(() => {
    if (serverError) {
      setServerError(null);
    }
  }, [serverError]);

  const openCreateSheet = useCallback(() => {
    if (!isAuthenticated) {
      redirectToLogin();
      return;
    }
    setServerError(null);
    setEditingReview(null);
    reset({ rating: 0, review: '' });
    setIsSheetVisible(true);
  }, [isAuthenticated, redirectToLogin, reset]);

  const openEditSheet = useCallback(
    (review: ReviewDto) => {
      if (!isAuthenticated) {
        redirectToLogin();
        return;
      }
      setServerError(null);
      setEditingReview(review);
      reset({
        rating: review.rating,
        review: review.review,
      });
      setIsSheetVisible(true);
    },
    [isAuthenticated, redirectToLogin, reset],
  );

  const handleHeaderAction = useCallback(() => {
    if (myReview) {
      openEditSheet(myReview);
      return;
    }
    openCreateSheet();
  }, [myReview, openCreateSheet, openEditSheet]);

  const handleCloseSheet = useCallback(() => {
    if (!createReviewMutation.isPending && !updateReviewMutation.isPending) {
      setIsSheetVisible(false);
      setServerError(null);
    }
  }, [createReviewMutation.isPending, updateReviewMutation.isPending]);

  const onSubmitReview = useCallback(
    async (values: ReviewFormValues) => {
      if (!productId) {
        return;
      }

      setServerError(null);
      const isEditing = Boolean(editingReview);

      try {
        if (editingReview) {
          await updateReviewMutation.mutateAsync({
            reviewId: editingReview._id,
            productId,
            payload: {
              rating: values.rating,
              review: values.review.trim(),
            },
          });
          notify(t('reviews.updateSuccess'), { tone: 'success' });
        } else {
          await createReviewMutation.mutateAsync({
            product: productId,
            rating: values.rating,
            review: values.review.trim(),
          });
          notify(t('reviews.createSuccess'), { tone: 'success' });
        }
        setIsSheetVisible(false);
        setEditingReview(null);
      } catch (error) {
        const mapped = mapReviewsApiError(error, t, isEditing ? 'update' : 'create');
        let appliedFieldError = false;

        for (const [field, message] of Object.entries(mapped.fieldErrors)) {
          if (REVIEW_FORM_FIELDS.has(field as keyof ReviewFormValues)) {
            setError(field as keyof ReviewFormValues, { type: 'server', message });
            appliedFieldError = true;
          }
        }

        if (
          !appliedFieldError ||
          mapped.isAlreadyReviewed ||
          mapped.isForbidden ||
          mapped.isNotFound
        ) {
          setServerError(mapped.message);
        }
      }
    },
    [createReviewMutation, editingReview, notify, productId, setError, t, updateReviewMutation],
  );

  const submitForm = useCallback(() => {
    void handleSubmit(onSubmitReview)();
  }, [handleSubmit, onSubmitReview]);

  const handleRequestDelete = useCallback((review: ReviewDto) => {
    setReviewToDelete(review);
  }, []);

  const handleCancelDelete = useCallback(() => {
    if (!deleteReviewMutation.isPending) {
      setReviewToDelete(null);
    }
  }, [deleteReviewMutation.isPending]);

  const handleConfirmDelete = useCallback(async () => {
    if (!reviewToDelete || !productId) {
      return;
    }

    try {
      await deleteReviewMutation.mutateAsync({
        reviewId: reviewToDelete._id,
        productId,
      });
      setReviewToDelete(null);
      notify(t('reviews.deleteSuccess'), { tone: 'success' });
    } catch (error) {
      const mapped = mapReviewsApiError(error, t, 'delete');
      notify(mapped.message, { tone: 'error' });
    }
  }, [deleteReviewMutation, notify, productId, reviewToDelete, t]);

  return {
    productId,
    productTitle: product?.title ?? '',
    averageRating,
    totalReviews,
    reviews,
    myReview,
    isAuthenticated,
    isInitialLoading: reviewsQuery.isPending && reviews.length === 0,
    isError: reviewsQuery.isError && reviews.length === 0,
    error: reviewsQuery.error,
    isRefreshing,
    isFetchingNextPage: reviewsQuery.isFetchingNextPage,
    hasNextPage: Boolean(reviewsQuery.hasNextPage),
    isSheetVisible,
    isEditing: Boolean(editingReview),
    isSubmitting: createReviewMutation.isPending || updateReviewMutation.isPending,
    isDeleteDialogVisible: Boolean(reviewToDelete),
    isDeleting: deleteReviewMutation.isPending,
    serverError,
    control,
    isOwnReview,
    getAuthorDisplayName,
    formatDate,
    handlers: {
      handleBack,
      handleRefresh,
      handleRetry,
      handleLoadMore,
      handleHeaderAction,
      openEditSheet,
      handleCloseSheet,
      clearServerError,
      submitForm,
      handleRequestDelete,
      handleCancelDelete,
      handleConfirmDelete,
    },
  };
}
