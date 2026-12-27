import React, { createContext, useCallback, useContext, useMemo } from 'react';

import { ASYNC_STORAGE_KEYS } from '@/constants/storage-keys';
import { asyncStorageService } from '@/services/storage/async-storage.service';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setThemeMode as setThemeModeAction } from '@/store/slices/app-preferences.slice';
import { type AppTheme, getTheme } from '@/theme';
import type { ThemeMode } from '@/types/common';

interface ThemeContextValue {
  theme: AppTheme;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => Promise<void>;
  toggleTheme: () => Promise<void>;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const themeMode = useAppSelector((state) => state.appPreferences.themeMode);

  const setThemeMode = useCallback(
    async (mode: ThemeMode) => {
      dispatch(setThemeModeAction(mode));
      await asyncStorageService.setString(ASYNC_STORAGE_KEYS.THEME_MODE, mode);
    },
    [dispatch],
  );

  const toggleTheme = useCallback(async () => {
    const nextMode: ThemeMode = themeMode === 'dark' ? 'light' : 'dark';
    await setThemeMode(nextMode);
  }, [setThemeMode, themeMode]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme: getTheme(themeMode),
      themeMode,
      setThemeMode,
      toggleTheme,
    }),
    [setThemeMode, themeMode, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useThemeContext(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useThemeContext must be used inside ThemeProvider');
  }
  return ctx;
}
