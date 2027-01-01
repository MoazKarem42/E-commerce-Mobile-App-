import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import type { SegmentedOption } from '@/components/forms/SegmentedControl';
import type { BadgeTone } from '@/components/ui/StatusBadge';
import { useCurrentUserQuery } from '@/features/auth';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { ROUTES } from '@/navigation/routes';
import { useAuthSession } from '@/navigation/useAuthSession';
import type { AppLanguage, ThemeMode } from '@/types/common';
import { env } from '@/utils/env';

import { APP_VERSION_FALLBACK } from '../constants';

export interface UseAdminAppSettingsScreenResult {
  themeMode: ThemeMode;
  themeOptions: readonly SegmentedOption<ThemeMode>[];
  language: AppLanguage;
  languageOptions: readonly SegmentedOption<AppLanguage>[];
  appName: string;
  appVersion: string;
  environmentValue: string;
  roleLabel: string;
  roleTone: BadgeTone;
  handlers: {
    onBack: () => void;
    onThemeModeChange: (mode: ThemeMode) => void;
    onLanguageChange: (language: AppLanguage) => void;
    onSwitchToStore: () => void;
  };
}

export function useAdminAppSettingsScreen(): UseAdminAppSettingsScreenResult {
  const router = useRouter();
  const { t } = useTranslation();
  const { themeMode, setThemeMode } = useAppTheme();
  const { language, changeLanguage } = useDirection();
  const { isAuthenticated } = useAuthSession();
  const currentUserQuery = useCurrentUserQuery({ enabled: isAuthenticated });

  const themeOptions = useMemo<readonly SegmentedOption<ThemeMode>[]>(
    () => [
      { value: 'dark', label: t('admin.settings.app.appearanceDark') },
      { value: 'light', label: t('admin.settings.app.appearanceLight') },
    ],
    [t],
  );

  const languageOptions = useMemo<readonly SegmentedOption<AppLanguage>[]>(
    () => [
      { value: 'en', label: t('admin.settings.app.languageEn') },
      { value: 'ar', label: t('admin.settings.app.languageAr') },
    ],
    [t],
  );

  const appName = t('app.name');

  const appVersion = useMemo(() => {
    const configVersion = Constants.expoConfig?.version;
    return typeof configVersion === 'string' && configVersion.trim()
      ? configVersion.trim()
      : APP_VERSION_FALLBACK;
  }, []);

  const environmentValue = useMemo(() => {
    if (env.apiBaseUrl) {
      return `${env.appEnv} · ${env.apiBaseUrl}`;
    }
    return env.appEnv;
  }, []);

  const normalizedRole = currentUserQuery.data?.role?.trim().toLowerCase();

  const { roleLabel, roleTone } = useMemo<{ roleLabel: string; roleTone: BadgeTone }>(() => {
    if (normalizedRole === 'admin') {
      return { roleLabel: t('admin.customers.roles.admin'), roleTone: 'accent' };
    }
    if (normalizedRole === 'manager') {
      return { roleLabel: t('admin.customers.roles.manager'), roleTone: 'info' };
    }
    return { roleLabel: t('admin.customers.roles.user'), roleTone: 'neutral' };
  }, [normalizedRole, t]);

  const onBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.ADMIN_SETTINGS);
  }, [router]);

  const onThemeModeChange = useCallback(
    (mode: ThemeMode) => {
      void setThemeMode(mode);
    },
    [setThemeMode],
  );

  const onLanguageChange = useCallback(
    (nextLanguage: AppLanguage) => {
      void changeLanguage(nextLanguage);
    },
    [changeLanguage],
  );

  const onSwitchToStore = useCallback(() => {
    router.replace(ROUTES.HOME);
  }, [router]);

  return {
    themeMode,
    themeOptions,
    language,
    languageOptions,
    appName,
    appVersion,
    environmentValue,
    roleLabel,
    roleTone,
    handlers: {
      onBack,
      onThemeModeChange,
      onLanguageChange,
      onSwitchToStore,
    },
  };
}
