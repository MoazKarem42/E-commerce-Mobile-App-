import React from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { formatCurrency } from '@/utils/format';

export type PriceDisplaySize = 'sm' | 'md' | 'lg';
export type PriceDisplayTone = 'default' | 'savings';

export interface PriceDisplayProps {
  amount: number;
  originalAmount?: number;
  currency?: string;
  size?: PriceDisplaySize;
  tone?: PriceDisplayTone;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function PriceDisplay({
  amount,
  originalAmount,
  currency = 'EGP',
  size = 'md',
  tone = 'default',
  compact = false,
  style,
}: PriceDisplayProps) {
  const { theme } = useAppTheme();
  const { language, rowDirection } = useDirection();

  const currentVariant = size === 'lg' ? 'priceLarge' : size === 'md' ? 'subheading' : 'price';
  const originalVariant = size === 'lg' ? 'body' : 'bodySmall';
  const currentColor = tone === 'savings' ? 'success' : 'textPrimary';
  const hasDiscount = originalAmount !== undefined && originalAmount > amount;

  return (
    <View
      style={[
        styles.container,
        {
          flexDirection: rowDirection,
          flexWrap: compact ? 'nowrap' : 'wrap',
          gap: compact ? theme.spacing.xs : theme.spacing.sm,
        },
        style,
      ]}
    >
      <AppText variant={currentVariant} color={currentColor} tabularNums numberOfLines={1}>
        {formatCurrency(amount, currency, language)}
      </AppText>
      {hasDiscount ? (
        <AppText
          variant={originalVariant}
          color="textMuted"
          tabularNums
          strikethrough
          numberOfLines={1}
        >
          {formatCurrency(originalAmount, currency, language)}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'baseline',
  },
});
