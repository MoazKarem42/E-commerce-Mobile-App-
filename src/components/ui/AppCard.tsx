import React from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';
import type { ElevationLevel, SpacingToken } from '@/theme';

export type CardSurfaceVariant = 'surface' | 'elevated' | 'higher';

export interface AppCardProps extends ViewProps {
  variant?: CardSurfaceVariant;
  padding?: SpacingToken;
  elevationLevel?: ElevationLevel;
}

export function AppCard({
  variant = 'surface',
  padding = 'lg',
  elevationLevel = 'none',
  style,
  children,
  ...rest
}: AppCardProps) {
  const { theme } = useAppTheme();

  const backgroundColor =
    variant === 'higher'
      ? theme.colors.surfaceHigher
      : variant === 'elevated'
        ? theme.colors.surfaceElevated
        : theme.colors.surface;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.lg,
          padding: theme.spacing[padding],
        },
        theme.elevation[elevationLevel],
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
  },
});
