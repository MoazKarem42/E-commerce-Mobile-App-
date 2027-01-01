import { useFonts } from 'expo-font';
import { LocaleProvider, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect } from 'react';

import { OnboardingScreen } from '@/features/onboarding';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { ROUTES } from '@/navigation/routes';
import { createStackScreenOptions } from '@/navigation/stack-options';
import { useAuthSession } from '@/navigation/useAuthSession';
import { AppProviders } from '@/providers/AppProviders';
import { useAppSelector } from '@/store/hooks';
import { FONT_ASSETS } from '@/theme';

export const unstable_settings = {
  anchor: '(tabs)',
};

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

function RootNavigator({ fontsReady }: { fontsReady: boolean }) {
  const { theme } = useAppTheme();
  const { direction, language } = useDirection();
  const { isAuthenticated, isHydrating } = useAuthSession();
  const isPreferencesHydrated = useAppSelector((state) => state.appPreferences.isHydrated);
  const hasCompletedOnboarding = useAppSelector(
    (state) => state.appPreferences.hasCompletedOnboarding,
  );

  const isAppReady = fontsReady && isPreferencesHydrated && !isHydrating;

  useEffect(() => {
    if (isAppReady) {
      void SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [isAppReady]);

  if (!isAppReady) {
    return null;
  }

  // Render branded onboarding outside the Stack so Home mounts cleanly right after completion.
  if (!hasCompletedOnboarding) {
    return (
      <LocaleProvider direction={direction}>
        <OnboardingScreen />
      </LocaleProvider>
    );
  }

  return (
    <LocaleProvider direction={direction}>
      <Stack screenOptions={createStackScreenOptions(theme, language)}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="products" options={{ headerShown: false }} />
        <Stack.Screen name="categories" options={{ headerShown: false }} />
        <Stack.Screen name="brands" options={{ headerShown: false }} />
        <Stack.Screen name="coupons" options={{ headerShown: false }} />
        <Stack.Screen name="reviews" options={{ headerShown: false }} />
        <Stack.Screen name="blogs" options={{ headerShown: false }} />
        <Stack.Screen name="content" options={{ headerShown: false }} />

        <Stack.Protected guard={isAuthenticated} redirectTo={ROUTES.AUTH_LOGIN}>
          <Stack.Screen name="checkout" options={{ headerShown: false }} />
          <Stack.Screen name="orders" options={{ headerShown: false }} />
          <Stack.Screen name="addresses" options={{ headerShown: false }} />
          <Stack.Screen name="profile" options={{ headerShown: false }} />
          <Stack.Screen name="admin" options={{ headerShown: false }} />
        </Stack.Protected>

        <Stack.Protected guard={__DEV__}>
          <Stack.Screen name="design-system" options={{ headerShown: false }} />
        </Stack.Protected>

        <Stack.Screen name="+not-found" options={{ title: '' }} />
      </Stack>
    </LocaleProvider>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(FONT_ASSETS);
  const fontsReady = fontsLoaded || Boolean(fontError);

  return (
    <AppProviders>
      <RootNavigator fontsReady={fontsReady} />
    </AppProviders>
  );
}
