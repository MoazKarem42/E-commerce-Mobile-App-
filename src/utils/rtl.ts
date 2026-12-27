import { I18nManager, Platform } from 'react-native';

import type { AppLanguage, TextDirection } from '@/types/common';

export function isRtlLanguage(language: AppLanguage): boolean {
  return language === 'ar';
}

export function getDirectionForLanguage(language: AppLanguage): TextDirection {
  return isRtlLanguage(language) ? 'rtl' : 'ltr';
}

/**
 * Synchronizes React Native's native I18nManager flag with the chosen app language.
 * Returns `true` when native I18nManager changed and a full reload is recommended
 * for native system widgets (e.g. native alerts/pickers) to reflect the new direction.
 *
 * Meanwhile, our LocalizationProvider + Expo Router's LocaleProvider + direction-aware styles
 * update the visible UI immediately without forcing an abrupt crash/reload during Expo Go dev.
 */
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
