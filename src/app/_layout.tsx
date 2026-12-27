import { LocaleProvider, Stack } from 'expo-router';
import React from 'react';

import { LoadingState } from '@/components/feedback/LoadingState';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { useAuthSession } from '@/navigation/useAuthSession';
import { AppProviders } from '@/providers/AppProviders';

function RootNavigator() {
  const { theme } = useAppTheme();
  const { direction } = useDirection();
  const { isAuthenticated, isHydrating } = useAuthSession();

  if (isHydrating) {
    return <LoadingState />;
  }

  return (
    <LocaleProvider direction={direction}>
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: theme.colors.surface,
          },
          headerTintColor: theme.colors.textPrimary,
          headerShadowVisible: false,
          contentStyle: {
            backgroundColor: theme.colors.background,
          },
        }}
      >
        {/* Main bottom tabs (guest-accessible) */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

        {/* Authentication group */}
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />

        {/* Guest-accessible catalog stacks */}
        <Stack.Screen name="products" options={{ headerShown: false }} />
        <Stack.Screen name="categories" options={{ headerShown: false }} />
        <Stack.Screen name="brands" options={{ headerShown: false }} />

        {/* Authenticated-only stacks guarded by Expo Router Stack.Protected */}
        <Stack.Protected guard={isAuthenticated} redirectTo="(auth)">
          <Stack.Screen name="checkout" options={{ headerShown: false }} />
          <Stack.Screen name="orders" options={{ headerShown: false }} />
        </Stack.Protected>

        <Stack.Screen name="+not-found" options={{ title: '' }} />
      </Stack>
    </LocaleProvider>
  );
}

export default function RootLayout() {
  return (
    <AppProviders>
      <RootNavigator />
    </AppProviders>
  );
}
