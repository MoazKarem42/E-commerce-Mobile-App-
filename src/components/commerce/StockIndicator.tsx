import React from 'react';
import { type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

import { AppBadge } from '@/components/ui/AppBadge';
import { AppText } from '@/components/ui/AppText';

export type StockStatus = 'inStock' | 'lowStock' | 'outOfStock' | 'insufficient';

export interface StockIndicatorProps {
  status: StockStatus;
  count?: number;
  label?: string;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export function StockIndicator({ status, count, label, style, textStyle }: StockIndicatorProps) {
  if (status === 'insufficient') {
    return (
      <AppText variant="bodySmall" color="error" accessibilityRole="alert" style={textStyle}>
        {label ?? 'Not enough stock available'}
      </AppText>
    );
  }

  if (status === 'inStock') {
    return <AppBadge label={label ?? 'In stock'} tone="success" size="sm" style={style} />;
  }

  if (status === 'lowStock') {
    const defaultLabel = count !== undefined ? `Low stock · ${count} left` : 'Low stock';
    return <AppBadge label={label ?? defaultLabel} tone="warning" size="sm" style={style} />;
  }

  return <AppBadge label={label ?? 'Out of stock'} tone="danger" size="sm" style={style} />;
}
