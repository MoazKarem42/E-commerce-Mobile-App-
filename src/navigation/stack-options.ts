import type { Stack } from 'expo-router';
import type { ComponentProps } from 'react';

import { type AppTheme, resolveTextStyle } from '@/theme';
import type { AppLanguage } from '@/types/common';

type StackScreenOptions = Exclude<
  ComponentProps<typeof Stack>['screenOptions'],
  ((...args: never[]) => unknown) | undefined
>;

export function createStackScreenOptions(
  theme: AppTheme,
  language: AppLanguage,
): StackScreenOptions {
  const titleStyle = resolveTextStyle('subheading', language);

  return {
    headerStyle: {
      backgroundColor: theme.colors.surface,
    },
    headerTintColor: theme.colors.textPrimary,
    headerShadowVisible: false,
    headerTitleStyle: {
      fontFamily: titleStyle.fontFamily,
      fontSize: titleStyle.fontSize,
      color: theme.colors.textPrimary,
    },
    contentStyle: {
      backgroundColor: theme.colors.background,
    },
  };
}
