import * as Localization from 'expo-localization';
import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import { APP_CONSTANTS } from '@/constants/app';
import { ASYNC_STORAGE_KEYS } from '@/constants/storage-keys';
import { asyncStorageService } from '@/services/storage/async-storage.service';
import type { AppLanguage } from '@/types/common';
import { syncNativeRtlPreference } from '@/utils/rtl';

import arCommon from './locales/ar/common.json';
import enCommon from './locales/en/common.json';

export const resources = {
  en: {
    common: enCommon,
  },
  ar: {
    common: arCommon,
  },
} as const;

export const defaultNS = 'common';

function resolveDeviceLanguage(): AppLanguage {
  const firstLocale = Localization.getLocales()[0];
  const code = firstLocale?.languageCode?.toLowerCase();
  if (code === 'ar') {
    return 'ar';
  }
  return APP_CONSTANTS.DEFAULT_LANGUAGE;
}

function isSupportedLanguage(value: string | null): value is AppLanguage {
  return value === 'en' || value === 'ar';
}

const i18n = createInstance();

// Synchronous baseline initialization so `useTranslation` is always safe on first render.
void i18n.use(initReactI18next).init({
  resources,
  lng: resolveDeviceLanguage(),
  fallbackLng: APP_CONSTANTS.DEFAULT_LANGUAGE,
  defaultNS,
  ns: ['common'],
  interpolation: {
    escapeValue: false,
  },
});

export async function hydratePersistedLanguage(): Promise<AppLanguage> {
  const stored = await asyncStorageService.getString(ASYNC_STORAGE_KEYS.LANGUAGE);
  const resolved: AppLanguage = isSupportedLanguage(stored) ? stored : resolveDeviceLanguage();

  if (i18n.language !== resolved) {
    await i18n.changeLanguage(resolved);
  }

  syncNativeRtlPreference(resolved);
  return resolved;
}

export async function changeAppLanguage(
  language: AppLanguage,
): Promise<{ requiresNativeReload: boolean }> {
  await asyncStorageService.setString(ASYNC_STORAGE_KEYS.LANGUAGE, language);
  await i18n.changeLanguage(language);
  const requiresNativeReload = syncNativeRtlPreference(language);
  return { requiresNativeReload };
}

export default i18n;
