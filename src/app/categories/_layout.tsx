import { Stack } from 'expo-router';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { createStackScreenOptions } from '@/navigation/stack-options';

export default function CategoriesStackLayout() {
  const { theme } = useAppTheme();
  const { language } = useDirection();
  const { t } = useTranslation();

  return (
    <Stack screenOptions={createStackScreenOptions(theme, language)}>
      <Stack.Screen name="index" options={{ title: t('stacks.categories') }} />
    </Stack>
  );
}
