import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppBottomSheet } from '@/components/feedback/AppBottomSheet';
import { Skeleton } from '@/components/feedback/Skeleton';
import { AppInput } from '@/components/forms/AppInput';
import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { FilterChip } from '@/components/ui/FilterChip';
import { useAppTheme } from '@/hooks/useAppTheme';

import type { ProductFiltersState } from '../types';

export interface FilterLookupItem {
  _id: string;
  name: string;
}

export interface FilterBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  appliedFilters: ProductFiltersState;
  categories: readonly FilterLookupItem[];
  brands: readonly FilterLookupItem[];
  isCategoriesLoading?: boolean;
  isBrandsLoading?: boolean;
  hasMoreCategories?: boolean;
  isFetchingMoreCategories?: boolean;
  onLoadMoreCategories?: () => void;
  hasMoreBrands?: boolean;
  isFetchingMoreBrands?: boolean;
  onLoadMoreBrands?: () => void;
  onApply: (nextFilters: ProductFiltersState) => void;
  onReset: () => void;
}

function parseOptionalNumeric(raw: string): number | undefined {
  const cleaned = raw.trim().replaceAll(',', '');
  if (!cleaned) {
    return undefined;
  }
  const value = Number(cleaned);
  return Number.isFinite(value) && value >= 0 ? value : undefined;
}

interface DraftState {
  sessionKey: string;
  category: string | undefined;
  brand: string | undefined;
  minPrice: string;
  maxPrice: string;
  priceError: string | undefined;
}

function buildInitialDraft(sessionKey: string, appliedFilters: ProductFiltersState): DraftState {
  return {
    sessionKey,
    category: appliedFilters.category,
    brand: appliedFilters.brand,
    minPrice: appliedFilters.minPrice !== undefined ? String(appliedFilters.minPrice) : '',
    maxPrice: appliedFilters.maxPrice !== undefined ? String(appliedFilters.maxPrice) : '',
    priceError: undefined,
  };
}

export function FilterBottomSheet({
  visible,
  onClose,
  appliedFilters,
  categories,
  brands,
  isCategoriesLoading = false,
  isBrandsLoading = false,
  hasMoreCategories = false,
  isFetchingMoreCategories = false,
  onLoadMoreCategories,
  hasMoreBrands = false,
  isFetchingMoreBrands = false,
  onLoadMoreBrands,
  onApply,
  onReset,
}: FilterBottomSheetProps) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  // Keep AppBottomSheet mounted across open/close so BottomSheetModal runs its dismiss animation cleanly.
  const sessionKey = visible
    ? `open:${appliedFilters.category ?? ''}:${appliedFilters.brand ?? ''}:${appliedFilters.minPrice ?? ''}:${appliedFilters.maxPrice ?? ''}`
    : 'closed';

  const [draftState, setDraftState] = useState<DraftState>(() =>
    buildInitialDraft(sessionKey, appliedFilters),
  );

  const currentDraft =
    draftState.sessionKey === sessionKey
      ? draftState
      : buildInitialDraft(sessionKey, appliedFilters);

  const updateDraft = (updater: (prev: DraftState) => DraftState) => {
    setDraftState((prev) => {
      const base =
        prev.sessionKey === sessionKey ? prev : buildInitialDraft(sessionKey, appliedFilters);
      return updater(base);
    });
  };

  const handleApplyPress = () => {
    const minPrice = parseOptionalNumeric(currentDraft.minPrice);
    const maxPrice = parseOptionalNumeric(currentDraft.maxPrice);

    if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
      updateDraft((prev) => ({
        ...prev,
        priceError: t('products.filterSheet.invalidPriceRange'),
      }));
      return;
    }

    updateDraft((prev) => ({ ...prev, priceError: undefined }));
    onApply({
      category: currentDraft.category,
      brand: currentDraft.brand,
      minPrice,
      maxPrice,
    });
  };

  const handleClose = () => {
    setDraftState(buildInitialDraft('closed', appliedFilters));
    onClose();
  };

  const handleResetPress = () => {
    setDraftState({
      sessionKey,
      category: undefined,
      brand: undefined,
      minPrice: '',
      maxPrice: '',
      priceError: undefined,
    });
    onReset();
  };

  const footer = (
    <View style={[styles.footerRow, { gap: theme.spacing.sm }]}>
      <AppButton
        variant="secondary"
        size="md"
        fullWidth
        label={t('products.filterSheet.reset')}
        onPress={handleResetPress}
        style={styles.flexOne}
      />
      <AppButton
        variant="primary"
        size="md"
        fullWidth
        label={t('products.filterSheet.apply')}
        onPress={handleApplyPress}
        style={styles.flexOne}
      />
    </View>
  );

  return (
    <AppBottomSheet
      visible={visible}
      onClose={handleClose}
      title={t('products.filterSheet.title')}
      subtitle={t('products.filterSheet.subtitle')}
      snapPoints={['80%']}
      scrollable
      footer={footer}
    >
      <View style={{ gap: theme.spacing.xl, paddingBottom: theme.spacing.md }}>
        <View style={{ gap: theme.spacing.sm }}>
          <AppText variant="title" color="textPrimary">
            {t('products.filterSheet.categorySection')}
          </AppText>

          {isCategoriesLoading ? (
            <View style={[styles.chipWrap, { gap: theme.spacing.sm }]}>
              <Skeleton width={96} height={34} radius="pill" />
              <Skeleton width={88} height={34} radius="pill" />
              <Skeleton width={112} height={34} radius="pill" />
            </View>
          ) : (
            <View style={[styles.chipWrap, { gap: theme.spacing.sm }]}>
              <FilterChip
                label={t('products.filterSheet.allCategories')}
                selected={!currentDraft.category}
                onPress={() => updateDraft((prev) => ({ ...prev, category: undefined }))}
              />
              {categories.map((category) => (
                <FilterChip
                  key={category._id}
                  label={category.name}
                  selected={currentDraft.category === category._id}
                  onPress={() =>
                    updateDraft((prev) => ({
                      ...prev,
                      category: prev.category === category._id ? undefined : category._id,
                    }))
                  }
                />
              ))}
              {hasMoreCategories && onLoadMoreCategories ? (
                <AppButton
                  variant="secondary"
                  size="sm"
                  label={t('products.loadMoreFilters')}
                  loading={isFetchingMoreCategories}
                  disabled={isFetchingMoreCategories}
                  onPress={onLoadMoreCategories}
                />
              ) : null}
            </View>
          )}
        </View>

        <View style={{ gap: theme.spacing.sm }}>
          <AppText variant="title" color="textPrimary">
            {t('products.filterSheet.brandSection')}
          </AppText>

          {isBrandsLoading ? (
            <View style={[styles.chipWrap, { gap: theme.spacing.sm }]}>
              <Skeleton width={84} height={34} radius="pill" />
              <Skeleton width={76} height={34} radius="pill" />
              <Skeleton width={98} height={34} radius="pill" />
            </View>
          ) : (
            <View style={[styles.chipWrap, { gap: theme.spacing.sm }]}>
              <FilterChip
                label={t('products.filterSheet.allBrands')}
                selected={!currentDraft.brand}
                onPress={() => updateDraft((prev) => ({ ...prev, brand: undefined }))}
              />
              {brands.map((brand) => (
                <FilterChip
                  key={brand._id}
                  label={brand.name}
                  selected={currentDraft.brand === brand._id}
                  onPress={() =>
                    updateDraft((prev) => ({
                      ...prev,
                      brand: prev.brand === brand._id ? undefined : brand._id,
                    }))
                  }
                />
              ))}
              {hasMoreBrands && onLoadMoreBrands ? (
                <AppButton
                  variant="secondary"
                  size="sm"
                  label={t('products.loadMoreFilters')}
                  loading={isFetchingMoreBrands}
                  disabled={isFetchingMoreBrands}
                  onPress={onLoadMoreBrands}
                />
              ) : null}
            </View>
          )}
        </View>

        <View style={{ gap: theme.spacing.sm }}>
          <AppText variant="title" color="textPrimary">
            {t('products.filterSheet.priceSection')}
          </AppText>

          <View style={[styles.priceRow, { gap: theme.spacing.sm }]}>
            <AppInput
              label={t('products.filterSheet.minPriceLabel')}
              placeholder={t('products.filterSheet.minPricePlaceholder')}
              value={currentDraft.minPrice}
              onChangeText={(text) =>
                updateDraft((prev) => ({ ...prev, minPrice: text, priceError: undefined }))
              }
              keyboardType="numeric"
              forceLTR
              containerStyle={styles.flexOne}
            />
            <AppInput
              label={t('products.filterSheet.maxPriceLabel')}
              placeholder={t('products.filterSheet.maxPricePlaceholder')}
              value={currentDraft.maxPrice}
              onChangeText={(text) =>
                updateDraft((prev) => ({ ...prev, maxPrice: text, priceError: undefined }))
              }
              keyboardType="numeric"
              forceLTR
              containerStyle={styles.flexOne}
            />
          </View>

          {currentDraft.priceError ? (
            <AppText variant="bodySmall" color="error" accessibilityRole="alert">
              {currentDraft.priceError}
            </AppText>
          ) : null}
        </View>
      </View>
    </AppBottomSheet>
  );
}

const styles = StyleSheet.create({
  flexOne: {
    flex: 1,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
});
