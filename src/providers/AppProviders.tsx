import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { setupApiInterceptors } from '@/api';
import { ErrorBoundary } from '@/components/feedback/ErrorBoundary';
import { ToastHost } from '@/components/feedback/ToastHost';
import { APP_CONSTANTS } from '@/constants/app';
import { ASYNC_STORAGE_KEYS } from '@/constants/storage-keys';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import i18n, { hydratePersistedLanguage } from '@/localization/i18n';
import { asyncStorageService } from '@/services/storage/async-storage.service';
import { authTokenService } from '@/services/storage/auth-token.service';
import { useAppDispatch } from '@/store/hooks';
import { hydratePreferences } from '@/store/slices/app-preferences.slice';
import {
  clearSession,
  setAccountDeactivated,
  setSessionHydrated,
} from '@/store/slices/auth-session.slice';
import { showToast } from '@/store/slices/ui-feedback.slice';
import type { ThemeMode } from '@/types/common';

import { LocalizationProvider } from './LocalizationProvider';
import { QueryProvider } from './QueryProvider';
import { StoreProvider } from './StoreProvider';
import { ThemeProvider } from './ThemeProvider';

function AppBootstrap({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const { theme } = useAppTheme();
  const { direction } = useDirection();

  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(theme.colors.background).catch(() => undefined);
  }, [theme.colors.background]);

  useEffect(() => {
    let active = true;

    async function hydrateAppState() {
      const [language, storedTheme, token] = await Promise.all([
        hydratePersistedLanguage(),
        asyncStorageService.getString(ASYNC_STORAGE_KEYS.THEME_MODE),
        authTokenService.getToken(),
      ]);

      if (!active) {
        return;
      }

      const resolvedTheme: ThemeMode =
        storedTheme === 'light' || storedTheme === 'dark'
          ? storedTheme
          : APP_CONSTANTS.DEFAULT_THEME_MODE;

      dispatch(hydratePreferences({ language, themeMode: resolvedTheme }));
      dispatch(setSessionHydrated({ hasToken: Boolean(token) }));
    }

    void hydrateAppState();

    const teardownInterceptors = setupApiInterceptors({
      onUnauthorized: () => {
        dispatch(clearSession());
        dispatch(
          showToast({
            tone: 'warning',
            message: i18n.t('errors.unauthorized'),
          }),
        );
        router.replace('/(auth)/login');
      },
      onAccountDeactivated: (error) => {
        dispatch(setAccountDeactivated(error.message));
        dispatch(
          showToast({
            tone: 'error',
            title: i18n.t('auth.deactivatedBannerTitle'),
            message: i18n.t('errors.accountDeactivated'),
            durationMs: 5000,
          }),
        );
        router.replace('/(auth)/login');
      },
    });

    return () => {
      active = false;
      teardownInterceptors();
    };
  }, [dispatch]);

  return (
    <>
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
      {children}
      <View
        pointerEvents="box-none"
        style={[StyleSheet.absoluteFill, styles.toastLayer, { direction }]}
      >
        <ToastHost />
      </View>
    </>
  );
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <StoreProvider>
          <QueryProvider>
            <ThemeProvider>
              <LocalizationProvider>
                <BottomSheetModalProvider>
                  <ErrorBoundary>
                    <AppBootstrap>{children}</AppBootstrap>
                  </ErrorBoundary>
                </BottomSheetModalProvider>
              </LocalizationProvider>
            </ThemeProvider>
          </QueryProvider>
        </StoreProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  toastLayer: {
    zIndex: 999,
  },
});
