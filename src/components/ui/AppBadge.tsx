import type { LucideIcon } from 'lucide-react-native';
import React from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

import { AppText, type TextColorToken } from './AppText';

export type AppBadgeTone =
  'brand' | 'brandSubtle' | 'success' | 'warning' | 'danger' | 'neutral' | 'info';
export type AppBadgeSize = 'sm' | 'md';
export type AppBadgeShape = 'pill' | 'tag';

export interface AppBadgeProps {
  label: string;
  tone?: AppBadgeTone;
  size?: AppBadgeSize;
  shape?: AppBadgeShape;
  icon?: LucideIcon;
  dot?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function AppBadge({
  label,
  tone = 'neutral',
  size = 'md',
  shape = 'tag',
  icon: Icon,
  dot = false,
  style,
}: AppBadgeProps) {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();

  const palette: Record<
    AppBadgeTone,
    { bg: string; border: string; text: TextColorToken; rawText: string }
  > = {
    brand: {
      bg: theme.colors.accent,
      border: theme.colors.transparent,
      text: 'accentForeground',
      rawText: theme.colors.accentForeground,
    },
    brandSubtle: {
      bg: theme.colors.accentSoft,
      border: theme.colors.transparent,
      text: 'accentText',
      rawText: theme.colors.accentText,
    },
    success: {
      bg: theme.colors.successSoft,
      border: theme.colors.transparent,
      text: 'successForeground',
      rawText: theme.colors.successForeground,
    },
    warning: {
      bg: theme.colors.warningSoft,
      border: theme.colors.transparent,
      text: 'warningForeground',
      rawText: theme.colors.warningForeground,
    },
    danger: {
      bg: theme.colors.errorSoft,
      border: theme.colors.transparent,
      text: 'errorForeground',
      rawText: theme.colors.errorForeground,
    },
    info: {
      bg: theme.colors.infoSoft,
      border: theme.colors.transparent,
      text: 'infoForeground',
      rawText: theme.colors.infoForeground,
    },
    neutral: {
      bg: theme.colors.surfaceControl,
      border: theme.colors.transparent,
      text: 'textSecondary',
      rawText: theme.colors.textSecondary,
    },
  };

  const selected = palette[tone];
  const isSm = size === 'sm';

  return (
    <View
      style={[
        styles.badge,
        {
          flexDirection: rowDirection,
          backgroundColor: selected.bg,
          borderColor: selected.border,
          borderWidth: selected.border === theme.colors.transparent ? 0 : theme.sizing.borderWidth,
          borderRadius: shape === 'pill' ? theme.radius.pill : theme.radius.badge,
          paddingHorizontal: isSm ? theme.spacing.sm : theme.spacing.md,
          paddingVertical: isSm ? theme.spacing.xxs : theme.spacing.xs,
          gap: theme.spacing.xs,
        },
        style,
      ]}
    >
      {dot ? (
        <View
          style={[
            styles.dot,
            {
              backgroundColor: selected.rawText,
              borderRadius: theme.radius.full,
            },
          ]}
        />
      ) : null}
      {Icon ? (
        <Icon
          size={theme.sizing.iconSize.xs}
          color={selected.rawText}
          strokeWidth={theme.sizing.iconStroke.emphasis}
        />
      ) : null}
      <AppText
        variant="caption"
        weight="semibold"
        color={selected.text}
        align="center"
        numberOfLines={1}
      >
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: 6,
    height: 6,
  },
});
