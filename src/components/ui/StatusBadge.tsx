import React from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';

import { AppText, type TextColorToken } from './AppText';

export type BadgeTone = 'accent' | 'success' | 'warning' | 'error' | 'info' | 'neutral';

export interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
  style?: ViewStyle;
}

export function StatusBadge({ label, tone = 'neutral', style }: StatusBadgeProps) {
  const { theme } = useAppTheme();

  const palette: Record<BadgeTone, { bg: string; text: TextColorToken }> = {
    accent: { bg: theme.colors.accentSoft, text: 'accent' },
    success: { bg: theme.colors.successSoft, text: 'success' },
    warning: { bg: theme.colors.warningSoft, text: 'warning' },
    error: { bg: theme.colors.errorSoft, text: 'error' },
    info: { bg: theme.colors.infoSoft, text: 'info' },
    neutral: { bg: theme.colors.surfaceHigher, text: 'textSecondary' },
  };

  const selected = palette[tone];

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: selected.bg,
          borderRadius: theme.radius.pill,
          paddingHorizontal: theme.spacing.sm + 2,
          paddingVertical: theme.spacing.xs,
        },
        style,
      ]}
    >
      <AppText variant="overline" color={selected.text} align="center" numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
  },
});
