import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppBottomSheet } from '@/components/feedback/AppBottomSheet';
import { AppInput } from '@/components/forms/AppInput';
import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { FilterChip } from '@/components/ui/FilterChip';
import { type AdminSelectOption } from '@/features/admin/shared';
import { useAppTheme } from '@/hooks/useAppTheme';

import type { AdminProductsFilterState } from '../types';

export interface AdminProductsFilterSheetProps {
  visible: boolean;
  appliedFilters: AdminProductsFilterState;
  categoryOptions: readonly AdminSelectOption[];
  brandOptions: readonly AdminSelectOption[];
  isCategoriesLoading: boolean;
  isBrandsLoading: boolean;
  onApply: (filters: AdminProductsFilterState) => void;
  onReset: () => void;
  onClose: () => void;
}

function parseOptionalPrice(value: string): number | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return undefined;
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return undefined;
  }
  return parsed;
}

interface FilterSheetSessionProps {
  visible: boolean;
  appliedFilters: AdminProductsFilterState;
  categoryOptions: readonly AdminSelectOption[];
  brandOptions: readonly AdminSelectOption[];
  isCategoriesLoading: boolean;
  isBrandsLoading: boolean;
  onApply: (filters: AdminProductsFilterState) => void;
  onReset: () => void;
  onClose: () => void;
}

function FilterSheetSession({
  visible,
  appliedFilters,
  categoryOptions,
  brandOptions,
  isCategoriesLoading,
  isBrandsLoading,
  onApply,
  onReset,
  onClose,
}: FilterSheetSessionProps) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const [category, setCategory] = useState(appliedFilters.category ?? '');
  const [brand, setBrand] = useState(appliedFilters.brand ?? '');
  const [minPrice, setMinPrice] = useState(
    appliedFilters.minPrice !== undefined ? String(appliedFilters.minPrice) : '',
  );
  const [maxPrice, setMaxPrice] = useState(
    appliedFilters.maxPrice !== undefined ? String(appliedFilters.maxPrice) : '',
  );

  const handleApply = () => {
    const parsedMin = parseOptionalPrice(minPrice);
    const parsedMax = parseOptionalPrice(maxPrice);

    onApply({
      ...(category ? { category } : {}),
      ...(brand ? { brand } : {}),
      ...(parsedMin !== undefined ? { minPrice: parsedMin } : {}),
      ...(parsedMax !== undefined ? { maxPrice: parsedMax } : {}),
    });
  };

  const handleReset = () => {
    setCategory('');
    setBrand('');
    setMinPrice('');
    setMaxPrice('');
    onReset();
  };

  return (
    <AppBottomSheet
      visible={visible}
      onClose={onClose}
      title={t('admin.products.filters.title')}
      footer={
        <View style={[styles.footerRow, { gap: theme.spacing.sm }]}>
          <View style={styles.footerAction}>
            <AppButton
              label={t('admin.common.reset')}
              variant="secondary"
              size="md"
              onPress={handleReset}
              fullWidth
            />
          </View>
          <View style={styles.footerAction}>
            <AppButton
              label={t('admin.common.apply')}
              variant="primary"
              size="md"
              onPress={handleApply}
              fullWidth
            />
          </View>
        </View>
      }
    >
      <View style={{ gap: theme.spacing.lg }}>
        <View style={{ gap: theme.spacing.sm }}>
          <AppText variant="label" color="textPrimary">
            {t('admin.products.filters.category')}
          </AppText>
          {isCategoriesLoading ? (
            <ActivityIndicator size="small" color={theme.colors.textMuted} />
          ) : (
            <View style={[styles.chipCloud, { gap: theme.spacing.sm }]}>
              <FilterChip
                label={t('admin.products.filters.allCategories')}
                selected={category === ''}
                onPress={() => setCategory('')}
              />
              {categoryOptions.map((option) => (
                <FilterChip
                  key={option.value}
                  label={option.label}
                  selected={category === option.value}
                  onPress={() => setCategory(category === option.value ? '' : option.value)}
                />
              ))}
            </View>
          )}
        </View>

        <View style={{ gap: theme.spacing.sm }}>
          <AppText variant="label" color="textPrimary">
            {t('admin.products.filters.brand')}
          </AppText>
          {isBrandsLoading ? (
            <ActivityIndicator size="small" color={theme.colors.textMuted} />
          ) : (
            <View style={[styles.chipCloud, { gap: theme.spacing.sm }]}>
              <FilterChip
                label={t('admin.products.filters.allBrands')}
                selected={brand === ''}
                onPress={() => setBrand('')}
              />
              {brandOptions.map((option) => (
                <FilterChip
                  key={option.value}
                  label={option.label}
                  selected={brand === option.value}
                  onPress={() => setBrand(brand === option.value ? '' : option.value)}
                />
              ))}
            </View>
          )}
        </View>

        <View style={[styles.priceRow, { gap: theme.spacing.sm }]}>
          <View style={styles.priceField}>
            <AppInput
              label={t('admin.products.filters.minPrice')}
              placeholder={t('admin.products.fields.pricePlaceholder')}
              value={minPrice}
              onChangeText={setMinPrice}
              keyboardType="numeric"
              forceLTR
            />
          </View>
          <View style={styles.priceField}>
            <AppInput
              label={t('admin.products.filters.maxPrice')}
              placeholder={t('admin.products.fields.pricePlaceholder')}
              value={maxPrice}
              onChangeText={setMaxPrice}
              keyboardType="numeric"
              forceLTR
            />
          </View>
        </View>
      </View>
    </AppBottomSheet>
  );
}

export function AdminProductsFilterSheet(props: AdminProductsFilterSheetProps) {
  return <FilterSheetSession key={props.visible ? 'open' : 'closed'} {...props} />;
}

const styles = StyleSheet.create({
  chipCloud: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  priceField: {
    flex: 1,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerAction: {
    flex: 1,
  },
});
