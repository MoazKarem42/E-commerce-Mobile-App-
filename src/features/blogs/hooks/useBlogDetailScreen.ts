import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { getApiErrorTranslationKey, normalizeApiError } from '@/api';
import { useDirection } from '@/hooks/useDirection';
import { ROUTES } from '@/navigation/routes';

import { useBlogDetailQuery } from './useBlogDetailQuery';
import { formatBlogDate } from './useBlogsScreen';

export function useBlogDetailScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { language } = useDirection();
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();

  const blogId = useMemo(() => {
    const raw = Array.isArray(id) ? id[0] : id;
    return raw?.trim() ?? '';
  }, [id]);

  const detailQuery = useBlogDetailQuery(blogId);
  const article = detailQuery.data;

  const isNotFound = useMemo(() => {
    if (!blogId) {
      return true;
    }
    if (!detailQuery.isError) {
      return false;
    }
    return normalizeApiError(detailQuery.error).code === 'NOT_FOUND';
  }, [blogId, detailQuery.error, detailQuery.isError]);

  const isInitialLoading = Boolean(blogId) && detailQuery.isPending && !article;
  const isErrorState = Boolean(blogId) && detailQuery.isError && !isNotFound && !article;

  const errorMessage = useMemo(() => {
    if (!detailQuery.error) {
      return undefined;
    }
    const normalized = normalizeApiError(detailQuery.error);
    return normalized.message || t(getApiErrorTranslationKey(normalized) as never);
  }, [detailQuery.error, t]);

  const createdAt = article?.createdAt;
  const formattedDate = useMemo(
    () => (createdAt ? formatBlogDate(createdAt, language) : ''),
    [createdAt, language],
  );

  const authorName = article?.author?.name?.trim() ?? '';
  const authorLabel = authorName ? t('blogs.byAuthor', { name: authorName }) : '';
  const authorAvatar = article?.author?.profileImg?.trim() || undefined;
  const heroImageUri = article?.image?.trim() || undefined;

  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.BLOGS);
  }, [router]);

  const handleBackToBlogs = useCallback(() => {
    router.replace(ROUTES.BLOGS);
  }, [router]);

  const handleRetry = useCallback(() => {
    void detailQuery.refetch();
  }, [detailQuery]);

  return {
    article,
    authorName,
    authorLabel,
    authorAvatar,
    formattedDate,
    heroImageUri,
    isInitialLoading,
    isNotFound,
    isErrorState,
    error: detailQuery.error,
    errorMessage,
    handlers: {
      handleBack,
      handleBackToBlogs,
      handleRetry,
    },
  };
}
