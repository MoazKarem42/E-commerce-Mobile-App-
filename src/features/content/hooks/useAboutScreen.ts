import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking } from 'react-native';

import { getApiErrorTranslationKey, normalizeApiError } from '@/api';
import { ROUTES } from '@/navigation/routes';

import { useAboutQuery } from './useAboutQuery';
import { useStoreSettingsQuery } from './useStoreSettingsQuery';

export function useAboutScreen() {
  const router = useRouter();
  const { t } = useTranslation();

  const aboutQuery = useAboutQuery();
  const settingsQuery = useStoreSettingsQuery();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const sections = useMemo(() => aboutQuery.data ?? [], [aboutQuery.data]);
  const settings = settingsQuery.data;

  const isInitialLoading = aboutQuery.isPending && sections.length === 0;
  const isErrorState = aboutQuery.isError && sections.length === 0;
  const isEmpty = !isInitialLoading && !isErrorState && sections.length === 0;

  const errorMessage = useMemo(() => {
    if (!aboutQuery.error) {
      return undefined;
    }
    const normalized = normalizeApiError(aboutQuery.error);
    return normalized.message || t(getApiErrorTranslationKey(normalized) as never);
  }, [aboutQuery.error, t]);

  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.PROFILE);
  }, [router]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([aboutQuery.refetch(), settingsQuery.refetch()]);
    } finally {
      setIsRefreshing(false);
    }
  }, [aboutQuery, settingsQuery]);

  const handleRetryAbout = useCallback(() => {
    void aboutQuery.refetch();
  }, [aboutQuery]);

  const handleRetrySettings = useCallback(() => {
    void settingsQuery.refetch();
  }, [settingsQuery]);

  const handleEmailPress = useCallback(() => {
    const email = settings?.email?.trim();
    if (!email) {
      return;
    }
    void Linking.openURL(`mailto:${email}`).catch(() => {});
  }, [settings?.email]);

  const handlePhonePress = useCallback(() => {
    const phone = settings?.phone?.trim();
    if (!phone) {
      return;
    }
    const dialable = phone.replace(/[^\d+]/g, '');
    if (!dialable) {
      return;
    }
    void Linking.openURL(`tel:${dialable}`).catch(() => {});
  }, [settings?.phone]);

  const handleViewFaqs = useCallback(() => {
    router.push(ROUTES.FAQS);
  }, [router]);

  const handleContactSupport = useCallback(() => {
    router.push(ROUTES.CONTACT_SUPPORT);
  }, [router]);

  return {
    sections,
    settings,
    isInitialLoading,
    isErrorState,
    isEmpty,
    error: aboutQuery.error,
    errorMessage,
    isSettingsLoading: settingsQuery.isPending && !settings,
    isSettingsError: settingsQuery.isError && !settings,
    settingsError: settingsQuery.error,
    isRefreshing,
    handlers: {
      handleBack,
      handleRefresh,
      handleRetryAbout,
      handleRetrySettings,
      handleEmailPress,
      handlePhonePress,
      handleViewFaqs,
      handleContactSupport,
    },
  };
}
