import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { getApiErrorTranslationKey, normalizeApiError } from '@/api';
import { ROUTES } from '@/navigation/routes';

import { useFaqsQuery } from './useFaqsQuery';

export function useFaqsScreen() {
  const router = useRouter();
  const { t } = useTranslation();

  const faqsQuery = useFaqsQuery();
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const sortedFaqs = useMemo(() => {
    const list = faqsQuery.data ?? [];
    return [...list].sort((a, b) => a.order - b.order);
  }, [faqsQuery.data]);

  const filteredFaqs = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();
    if (!needle) {
      return sortedFaqs;
    }
    return sortedFaqs.filter(
      (item) =>
        item.question.toLowerCase().includes(needle) || item.answer.toLowerCase().includes(needle),
    );
  }, [searchQuery, sortedFaqs]);

  const hasSearch = searchQuery.trim().length > 0;
  const isInitialLoading = faqsQuery.isPending && sortedFaqs.length === 0;
  const isErrorState = faqsQuery.isError && sortedFaqs.length === 0;
  const isEmpty = !isInitialLoading && !isErrorState && filteredFaqs.length === 0;

  const errorMessage = useMemo(() => {
    if (!faqsQuery.error) {
      return undefined;
    }
    const normalized = normalizeApiError(faqsQuery.error);
    return normalized.message || t(getApiErrorTranslationKey(normalized) as never);
  }, [faqsQuery.error, t]);

  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.PROFILE);
  }, [router]);

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value);
  }, []);

  const handleClearSearch = useCallback(() => {
    setSearchQuery('');
  }, []);

  const handleToggleItem = useCallback((id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  }, []);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await faqsQuery.refetch();
    } finally {
      setIsRefreshing(false);
    }
  }, [faqsQuery]);

  const handleRetry = useCallback(() => {
    void faqsQuery.refetch();
  }, [faqsQuery]);

  const handleContactSupport = useCallback(() => {
    router.push(ROUTES.CONTACT_SUPPORT);
  }, [router]);

  return {
    faqs: filteredFaqs,
    searchQuery,
    hasSearch,
    expandedId,
    isInitialLoading,
    isErrorState,
    isEmpty,
    isRefreshing,
    error: faqsQuery.error,
    errorMessage,
    handlers: {
      handleBack,
      handleSearchChange,
      handleClearSearch,
      handleToggleItem,
      handleRefresh,
      handleRetry,
      handleContactSupport,
    },
  };
}
