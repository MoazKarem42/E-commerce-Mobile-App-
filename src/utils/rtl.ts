import { I18nManager, Platform } from 'react-native';

import type { AppLanguage, TextDirection } from '@/types/common';

export function isRtlLanguage(language: AppLanguage): boolean {
  return language === 'ar';
}

export function getDirectionForLanguage(language: AppLanguage): TextDirection {
  return isRtlLanguage(language) ? 'rtl' : 'ltr';
}

export function isNativeRtlSynced(language: AppLanguage): boolean {
  if (Platform.OS === 'web') {
    return true;
  }
  return I18nManager.isRTL === isRtlLanguage(language);
}

// Mirrors native I18nManager when supported; layout direction is driven by container `direction`.
export function syncNativeRtlPreference(language: AppLanguage): boolean {
  const shouldBeRtl = isRtlLanguage(language);

  if (Platform.OS === 'web') {
    if (typeof document !== 'undefined') {
      document.documentElement.dir = shouldBeRtl ? 'rtl' : 'ltr';
      document.documentElement.lang = language;
    }
    return false;
  }

  const changed = I18nManager.isRTL !== shouldBeRtl;
  I18nManager.allowRTL(true);

  if (changed) {
    I18nManager.forceRTL(shouldBeRtl);
  }

  return changed;
}
