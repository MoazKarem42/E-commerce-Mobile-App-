import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { FilterChip } from '@/components/ui/FilterChip';
import { useAppTheme } from '@/hooks/useAppTheme';

import type { ActiveFilterChipItem } from '../hooks/useProductListingScreen';

export interface ActiveFilterBarProps {
  filters: readonly ActiveFilterChipItem[];
  onClearAll: () => void;
}

export function ActiveFilterBar({ filters, onClearAll }: ActiveFilterBarProps) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  if (filters.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          {
            paddingHorizontal: theme.spacing.screenPadding,
            gap: theme.spacing.sm,
          },
        ]}
      >
        {filters.map((chip) => (
          <FilterChip
            key={chip.key}
            label={chip.label}
            selected
            onRemove={chip.onRemove}
            removeAccessibilityLabel={t('products.a11y.removeFilter', { label: chip.label })}
          />
        ))}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('products.clearAll')}
          hitSlop={theme.sizing.hitSlop.md}
          onPress={onClearAll}
          style={({ pressed }) => [
            styles.clearButton,
            {
              paddingHorizontal: theme.spacing.xs,
              opacity: pressed ? 0.7 : 1,
            },
          ]}
        >
          <AppText variant="label" color="accentText">
            {t('products.clearAll')}
          </AppText>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  content: {
    alignItems: 'center',
  },
  clearButton: {
    minHeight: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
