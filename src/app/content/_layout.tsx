import { Stack } from 'expo-router';
import React from 'react';

import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { createStackScreenOptions } from '@/navigation/stack-options';

export default function ContentStackLayout() {
  const { theme } = useAppTheme();
  const { language } = useDirection();

  return (
    <Stack screenOptions={{ ...createStackScreenOptions(theme, language), headerShown: false }}>
      <Stack.Screen name="about" options={{ headerShown: false }} />
      <Stack.Screen name="faqs" options={{ headerShown: false }} />
      <Stack.Screen name="contact" options={{ headerShown: false }} />
      <Stack.Screen name="privacy" options={{ headerShown: false }} />
      <Stack.Screen name="terms" options={{ headerShown: false }} />
    </Stack>
  );
}
