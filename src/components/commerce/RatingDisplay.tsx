import { Star } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

export type RatingDisplayVariant = 'inline' | 'chip';
export type RatingDisplaySize = 'sm' | 'md';

export interface RatingDisplayProps {
  rating: number;
  reviewCount?: number;
  reviewLabel?: string;
  variant?: RatingDisplayVariant;
  size?: RatingDisplaySize;
  style?: StyleProp<ViewStyle>;
}

export function RatingDisplay({
  rating,
  reviewCount,
  reviewLabel,
  variant = 'inline',
  size = 'sm',
  style,
}: RatingDisplayProps) {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();
  const { t } = useTranslation();

  const isChip = variant === 'chip';
  const isMd = size === 'md';
  const iconSize = isMd ? theme.sizing.iconSize.sm : theme.sizing.iconSize.xs;
  const scoreText = rating.toFixed(1);
  const secondaryText = reviewLabel ?? (reviewCount !== undefined ? `(${reviewCount})` : undefined);

  const accessibilityLabel = reviewLabel
    ? `${t('components.ratingStars', { rating: scoreText })}, ${reviewLabel.replace(/[()]/g, '')}`
    : reviewCount !== undefined
      ? t('components.ratingStarsWithCount', { rating: scoreText, count: String(reviewCount) })
      : t('components.ratingStars', { rating: scoreText });

  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={accessibilityLabel}
      style={[
        styles.container,
        {
          flexDirection: rowDirection,
          gap: theme.spacing.xs,
        },
        isChip && {
          backgroundColor: theme.colors.surfaceControl,
          borderColor: theme.colors.border,
          borderWidth: theme.sizing.borderWidth,
          borderRadius: theme.radius.control,
          paddingHorizontal: theme.spacing.sm,
          paddingVertical: theme.spacing.xs,
          alignSelf: 'flex-start',
        },
        style,
      ]}
    >
      <Star
        size={iconSize}
        color={theme.colors.rating}
        fill={theme.colors.rating}
        strokeWidth={theme.sizing.iconStroke.regular}
      />
      <AppText
        variant={isMd ? 'body' : 'caption'}
        color="textPrimary"
        weight="semibold"
        tabularNums
      >
        {scoreText}
      </AppText>
      {secondaryText ? (
        <AppText variant={isMd ? 'bodySmall' : 'caption'} color="textSecondary" numberOfLines={1}>
          {secondaryText}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
});
