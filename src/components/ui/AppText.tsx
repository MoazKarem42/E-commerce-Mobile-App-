import React from 'react';
import { Text, type TextProps, type TextStyle } from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import type { ThemeColors, TypographyVariant } from '@/theme';

export type TextColorToken =
  | 'textPrimary'
  | 'textSecondary'
  | 'textMuted'
  | 'accent'
  | 'accentForeground'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';

export interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: TextColorToken;
  align?: TextStyle['textAlign'];
}

export function AppText({
  variant = 'body',
  color = 'textPrimary',
  align,
  style,
  children,
  ...rest
}: AppTextProps) {
  const { theme } = useAppTheme();
  const { language, textAlign } = useDirection();

  const variantStyle = theme.typography[variant];
  const colorValue = (theme.colors as ThemeColors)[color];
  const familySet = theme.fontFamilies[language];

  const fontWeight = variantStyle.fontWeight;
  const resolvedFontFamily =
    fontWeight === '700'
      ? familySet.bold
      : fontWeight === '600'
        ? familySet.semibold
        : fontWeight === '500'
          ? familySet.medium
          : familySet.regular;

  return (
    <Text
      style={[
        variantStyle,
        {
          color: colorValue,
          textAlign: align ?? textAlign,
          fontFamily: resolvedFontFamily,
        },
        style,
      ]}
      {...rest}
    >
      {children}
    </Text>
  );
}
