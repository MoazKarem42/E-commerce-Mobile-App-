import { useRouter } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { ROUTES } from '@/navigation/routes';

export interface UseAdminSettingsHubScreenResult {
  appPreferencesSummary: string;
  handlers: {
    onBack: () => void;
    onOpenStoreSettings: () => void;
    onOpenContentHub: () => void;
    onOpenAppSettings: () => void;
    onReturnToStore: () => void;
  };
}

export function useAdminSettingsHubScreen(): UseAdminSettingsHubScreenResult {
  const router = useRouter();
  const { t } = useTranslation();
  const { themeMode } = useAppTheme();
  const { language } = useDirection();

  const appPreferencesSummary = useMemo(() => {
    const themeLabel =
      themeMode === 'dark'
        ? t('admin.settings.app.appearanceDark')
        : t('admin.settings.app.appearanceLight');
    const langLabel = language === 'ar' ? 'AR' : 'EN';
    return `${themeLabel} · ${langLabel}`;
  }, [language, t, themeMode]);

  const onBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.ADMIN);
  }, [router]);

  const onOpenStoreSettings = useCallback(() => {
    router.push(ROUTES.ADMIN_SETTINGS_STORE);
  }, [router]);

  const onOpenContentHub = useCallback(() => {
    router.push(ROUTES.ADMIN_CONTENT);
  }, [router]);

  const onOpenAppSettings = useCallback(() => {
    router.push(ROUTES.ADMIN_SETTINGS_APP);
  }, [router]);

  const onReturnToStore = useCallback(() => {
    router.replace(ROUTES.HOME);
  }, [router]);

  return {
    appPreferencesSummary,
    handlers: {
      onBack,
      onOpenStoreSettings,
      onOpenContentHub,
      onOpenAppSettings,
      onReturnToStore,
    },
  };
}
