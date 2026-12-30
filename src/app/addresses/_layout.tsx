import { Stack } from 'expo-router';
import React from 'react';

import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { createStackScreenOptions } from '@/navigation/stack-options';

export default function AddressesStackLayout() {
  const { theme } = useAppTheme();
  const { language } = useDirection();

  return (
    <Stack screenOptions={{ ...createStackScreenOptions(theme, language), headerShown: false }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="form" options={{ headerShown: false }} />
    </Stack>
  );
}
