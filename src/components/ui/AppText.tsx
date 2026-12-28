import React from 'react';
import { Text, type TextProps, type TextStyle } from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { resolveTextStyle, type TypographyVariant, type TypographyWeight } from '@/theme';

export type TextColorToken =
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
  | 'infoForeground';

export interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: TextColorToken;
  align?: TextStyle['textAlign'];
  weight?: TypographyWeight;
  tabularNums?: boolean;
  strikethrough?: boolean;
}

export function AppText({
  variant = 'body',
  color = 'textPrimary',
  align,
  weight,
  tabularNums,
  strikethrough = false,
  style,
  children,
  ...rest
}: AppTextProps) {
  const { theme } = useAppTheme();
  const { language, textAlign, writingDirection } = useDirection();

  const resolvedStyle = resolveTextStyle(variant, language, { weight, tabularNums });
  const colorMap: Record<TextColorToken, string> = {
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
  };

  return (
    <Text
      style={[
        resolvedStyle,
        {
          color: colorMap[color],
          textAlign: align ?? textAlign,
          writingDirection,
          ...(strikethrough ? { textDecorationLine: 'line-through' as const } : {}),
        },
        style,
      ]}
      {...rest}
    >
      {children}
    </Text>
  );
}
