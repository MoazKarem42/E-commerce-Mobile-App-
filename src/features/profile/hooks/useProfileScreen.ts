import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCurrentUserQuery } from '@/features/auth';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { useToast } from '@/hooks/useToast';
import { ROUTES } from '@/navigation/routes';
import { useAuthSession } from '@/navigation/useAuthSession';
import type { AppLanguage } from '@/types/common';
import { formatTimestamp } from '@/utils/format';

import { mapProfileApiError } from '../services';
import { useDeactivateAccountMutation } from './useProfileMutations';

function formatMemberSinceDate(isoDate: string | undefined, language: AppLanguage): string | null {
  if (!isoDate) {
    return null;
  }
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  try {
    return new Intl.DateTimeFormat(language === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US', {
      month: 'short',
      year: 'numeric',
    }).format(parsed);
  } catch {
    return formatTimestamp(parsed, 'MMM yyyy');
  }
}

export function useProfileScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { themeMode, toggleTheme } = useAppTheme();
  const { language, changeLanguage } = useDirection();
  const { notify } = useToast();
  const { isHydrating, isAuthenticated, logoutLocally } = useAuthSession();

  const currentUserQuery = useCurrentUserQuery({ enabled: isAuthenticated });
  const deactivateMutation = useDeactivateAccountMutation();

  const [isSignOutDialogVisible, setIsSignOutDialogVisible] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isDeactivateDialogVisible, setIsDeactivateDialogVisible] = useState(false);

  const user = currentUserQuery.data ?? null;
  const memberSince = useMemo(
    () => formatMemberSinceDate(user?.createdAt, language),
    [language, user?.createdAt],
  );
  const languageValue = language === 'ar' ? t('profile.languageAr') : t('profile.languageEn');
  const isDarkMode = themeMode === 'dark';
  const themeModeLabel = isDarkMode ? t('profile.darkMode') : t('profile.lightMode');

  const handleToggleLanguage = useCallback(() => {
    void changeLanguage(language === 'en' ? 'ar' : 'en');
  }, [changeLanguage, language]);

  const handleToggleTheme = useCallback(() => {
    void toggleTheme();
  }, [toggleTheme]);

  const handleSignIn = useCallback(() => {
    router.push({ pathname: ROUTES.AUTH_LOGIN, params: { returnTo: ROUTES.PROFILE } });
  }, [router]);

  const handleCreateAccount = useCallback(() => {
    router.push({ pathname: ROUTES.AUTH_REGISTER, params: { returnTo: ROUTES.PROFILE } });
  }, [router]);

  const handleOpenOrders = useCallback(() => {
    router.push(ROUTES.ORDERS);
  }, [router]);

  const handleOpenAddresses = useCallback(() => {
    router.push(ROUTES.ADDRESSES);
  }, [router]);

  const handleOpenWishlist = useCallback(() => {
    router.push(ROUTES.WISHLIST);
  }, [router]);

  const handleOpenCoupons = useCallback(() => {
    router.push(ROUTES.COUPONS);
  }, [router]);

  const handleOpenEditProfile = useCallback(() => {
    router.push(ROUTES.PROFILE_EDIT);
  }, [router]);

  const handleOpenChangePassword = useCallback(() => {
    router.push(ROUTES.PROFILE_CHANGE_PASSWORD);
  }, [router]);

  const handleOpenBlogs = useCallback(() => {
    router.push(ROUTES.BLOGS);
  }, [router]);

  const handleOpenAbout = useCallback(() => {
    router.push(ROUTES.ABOUT);
  }, [router]);

  const handleOpenFaqs = useCallback(() => {
    router.push(ROUTES.FAQS);
  }, [router]);

  const handleOpenContactSupport = useCallback(() => {
    router.push(ROUTES.CONTACT_SUPPORT);
  }, [router]);

  const handleOpenPrivacyPolicy = useCallback(() => {
    router.push(ROUTES.PRIVACY_POLICY);
  }, [router]);

  const handleOpenTermsConditions = useCallback(() => {
    router.push(ROUTES.TERMS_CONDITIONS);
  }, [router]);

  const handleRetryProfile = useCallback(() => {
    void currentUserQuery.refetch();
  }, [currentUserQuery]);

  const handleOpenSignOutDialog = useCallback(() => {
    setIsSignOutDialogVisible(true);
  }, []);

  const handleCloseSignOutDialog = useCallback(() => {
    if (!isSigningOut) {
      setIsSignOutDialogVisible(false);
    }
  }, [isSigningOut]);

  const handleConfirmSignOut = useCallback(async () => {
    setIsSigningOut(true);
    try {
      await logoutLocally();
      setIsSignOutDialogVisible(false);
      notify(t('profile.signedOutSuccess'), { tone: 'success' });
    } finally {
      setIsSigningOut(false);
    }
  }, [logoutLocally, notify, t]);

  const handleOpenDeactivateDialog = useCallback(() => {
    setIsDeactivateDialogVisible(true);
  }, []);

  const handleCloseDeactivateDialog = useCallback(() => {
    if (!deactivateMutation.isPending) {
      setIsDeactivateDialogVisible(false);
    }
  }, [deactivateMutation.isPending]);

  const handleConfirmDeactivate = useCallback(async () => {
    try {
      await deactivateMutation.mutateAsync();
      setIsDeactivateDialogVisible(false);
      notify(t('profile.deactivatedSuccess'), { tone: 'success' });
      router.replace(ROUTES.AUTH_LOGIN);
    } catch (error) {
      const mapped = mapProfileApiError(error, t, 'deactivateAccount');
      notify(mapped.message, { tone: 'error' });
    }
  }, [deactivateMutation, notify, router, t]);

  return {
    isHydrating,
    isAuthenticated,
    user,
    isLoadingProfile: isAuthenticated && currentUserQuery.isPending,
    isProfileError: isAuthenticated && currentUserQuery.isError && !user,
    profileError: currentUserQuery.error,
    memberSince,
    languageValue,
    isDarkMode,
    themeModeLabel,
    isSignOutDialogVisible,
    isSigningOut,
    isDeactivateDialogVisible,
    isDeactivating: deactivateMutation.isPending,
    handlers: {
      handleToggleLanguage,
      handleToggleTheme,
      handleSignIn,
      handleCreateAccount,
      handleOpenOrders,
      handleOpenAddresses,
      handleOpenWishlist,
      handleOpenCoupons,
      handleOpenEditProfile,
      handleOpenChangePassword,
      handleOpenBlogs,
      handleOpenAbout,
      handleOpenFaqs,
      handleOpenContactSupport,
      handleOpenPrivacyPolicy,
      handleOpenTermsConditions,
      handleRetryProfile,
      handleOpenSignOutDialog,
      handleCloseSignOutDialog,
      handleConfirmSignOut,
      handleOpenDeactivateDialog,
      handleCloseDeactivateDialog,
      handleConfirmDeactivate,
    },
  };
}
