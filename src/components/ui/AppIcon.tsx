import type { LucideIcon } from 'lucide-react-native';
import React from 'react';
import { type StyleProp, View, type ViewStyle } from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import type { sizing } from '@/theme';

export type IconSizeToken = keyof typeof sizing.iconSize;

export type IconColorToken =
  | 'textPrimary'
  | 'textSecondary'
  | 'textMuted'
  | 'textInverse'
  | 'textDisabled'
  | 'accent'
  | 'accentBrand'
  | 'accentText'
  | 'accentForeground'
  | 'secondaryAccent'
  | 'success'
  | 'successForeground'
  | 'warning'
  | 'warningForeground'
  | 'error'
  | 'errorForeground'
  | 'info'
  | 'infoForeground'
  | 'rating';

export interface AppIconProps {
  icon: LucideIcon;
  size?: IconSizeToken | number;
  color?: IconColorToken | (string & {});
  strokeWidth?: number;
  fill?: string;
  autoMirror?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function AppIcon({
  icon: Icon,
  size = 'md',
  color = 'textPrimary',
  strokeWidth = 1.75,
  fill,
  autoMirror = false,
  style,
}: AppIconProps) {
  const { theme } = useAppTheme();
  const { iconMirrorStyle } = useDirection();

  const resolvedSize = typeof size === 'number' ? size : theme.sizing.iconSize[size];

  const colorMap: Record<IconColorToken, string> = {
    textPrimary: theme.colors.textPrimary,
    textSecondary: theme.colors.textSecondary,
    textMuted: theme.colors.textMuted,
    textInverse: theme.colors.textInverse,
    textDisabled: theme.colors.textDisabled,
    accent: theme.colors.accent,
    accentBrand: theme.colors.accentBrand,
    accentText: theme.colors.accentText,
    accentForeground: theme.colors.accentForeground,
    secondaryAccent: theme.colors.secondaryAccent,
    success: theme.colors.success,
    successForeground: theme.colors.successForeground,
    warning: theme.colors.warning,
    warningForeground: theme.colors.warningForeground,
    error: theme.colors.error,
    errorForeground: theme.colors.errorForeground,
    info: theme.colors.info,
    infoForeground: theme.colors.infoForeground,
    rating: theme.colors.rating,
  };

  const resolvedColor = color in colorMap ? colorMap[color as IconColorToken] : color;

  const element = (
    <Icon size={resolvedSize} color={resolvedColor} strokeWidth={strokeWidth} fill={fill} />
  );

  if (autoMirror || style) {
    return <View style={[autoMirror ? iconMirrorStyle : undefined, style]}>{element}</View>;
  }

  return element;
}
