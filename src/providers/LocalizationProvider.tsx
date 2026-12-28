import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { I18nextProvider } from 'react-i18next';

import i18n, { changeAppLanguage } from '@/localization/i18n';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setLanguage as setLanguageAction } from '@/store/slices/app-preferences.slice';
import type { AppLanguage, TextDirection } from '@/types/common';
import {
  getDirectionForLanguage,
  isNativeRtlSynced as checkNativeRtlSynced,
  isRtlLanguage,
} from '@/utils/rtl';

interface LocalizationContextValue {
  language: AppLanguage;
  direction: TextDirection;
  isRTL: boolean;
  isNativeRtlSynced: boolean;
  requiresNativeReload: boolean;
  changeLanguage: (language: AppLanguage) => Promise<void>;
}

const LocalizationContext = createContext<LocalizationContextValue | null>(null);

export function LocalizationProvider({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const language = useAppSelector((state) => state.appPreferences.language);
  const [nativeReloadNeeded, setNativeReloadNeeded] = useState(false);

  const changeLanguage = useCallback(
    async (nextLanguage: AppLanguage) => {
      const result = await changeAppLanguage(nextLanguage);
      dispatch(setLanguageAction(nextLanguage));
      setNativeReloadNeeded(result.requiresNativeReload);
    },
    [dispatch],
  );

  const value = useMemo<LocalizationContextValue>(() => {
    const rtl = isRtlLanguage(language);
    const synced = checkNativeRtlSynced(language);
    return {
      language,
      direction: getDirectionForLanguage(language),
      isRTL: rtl,
      isNativeRtlSynced: synced,
      requiresNativeReload: nativeReloadNeeded || !synced,
      changeLanguage,
    };
  }, [changeLanguage, language, nativeReloadNeeded]);

  return (
    <I18nextProvider i18n={i18n}>
      <LocalizationContext.Provider value={value}>{children}</LocalizationContext.Provider>
    </I18nextProvider>
  );
}

export function useLocalizationContext(): LocalizationContextValue {
  const ctx = useContext(LocalizationContext);
  if (!ctx) {
    throw new Error('useLocalizationContext must be used inside LocalizationProvider');
  }
  return ctx;
}
