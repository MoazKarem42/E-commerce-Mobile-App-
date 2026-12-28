import React from 'react';
import { type StyleProp, type ViewStyle } from 'react-native';

import { AppBadge, type AppBadgeSize } from '@/components/ui/AppBadge';
import { formatDiscountPercent } from '@/utils/format';

export type DiscountBadgeVariant = 'solid' | 'subtle';

export interface DiscountBadgeProps {
  discountPercent: number;
  variant?: DiscountBadgeVariant;
  label?: string;
  size?: AppBadgeSize;
  style?: StyleProp<ViewStyle>;
}

export function DiscountBadge({
  discountPercent,
  variant = 'solid',
  label,
  size = 'sm',
  style,
}: DiscountBadgeProps) {
  const displayLabel = label ?? formatDiscountPercent(discountPercent);

  if (!label && discountPercent <= 0) {
    return null;
  }

  return (
    <AppBadge
      label={displayLabel}
      tone={variant === 'subtle' ? 'brandSubtle' : 'brand'}
      size={size}
      shape="pill"
      style={style}
    />
  );
}
