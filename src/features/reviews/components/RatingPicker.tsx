import { Star } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppField } from '@/components/forms/AppField';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

import { REVIEWS_LIMITS } from '../constants';

const STAR_VALUES = Array.from({ length: REVIEWS_LIMITS.RATING_MAX }, (_, index) => index + 1);

export interface RatingPickerProps {
  label?: string;
  value: number;
  onChange: (rating: number) => void;
  error?: string;
  disabled?: boolean;
}

export function RatingPicker({
  label,
  value,
  onChange,
  error,
  disabled = false,
}: RatingPickerProps) {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();
  const { t } = useTranslation();

  return (
    <AppField label={label} error={error}>
      <View
        accessibilityRole="radiogroup"
        style={[
          styles.row,
          {
            flexDirection: rowDirection,
            gap: theme.spacing.xs,
          },
        ]}
      >
        {STAR_VALUES.map((starValue) => {
          const isSelected = starValue <= value;
          return (
            <Pressable
              key={starValue}
              accessibilityRole="radio"
              accessibilityLabel={t('reviews.starAccessibility', { count: starValue })}
              accessibilityState={{ selected: starValue === value, disabled }}
              disabled={disabled}
              hitSlop={theme.sizing.hitSlop.sm}
              onPress={() => onChange(starValue)}
              style={({ pressed }) => [
                styles.starButton,
                {
                  minWidth: theme.sizing.minTouchTarget,
                  minHeight: theme.sizing.minTouchTarget,
                  borderRadius: theme.radius.control,
                  backgroundColor:
                    pressed && !disabled ? theme.colors.surfaceControl : theme.colors.transparent,
                  opacity: disabled ? 0.5 : 1,
                },
              ]}
            >
              <Star
                size={theme.sizing.iconSize.xxl}
                color={isSelected ? theme.colors.rating : theme.colors.borderStrong}
                fill={isSelected ? theme.colors.rating : theme.colors.transparent}
                strokeWidth={1.75}
              />
            </Pressable>
          );
        })}
      </View>
    </AppField>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
  },
  starButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
