import { Award, Grid2x2 } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { BrandCard } from '@/components/commerce/BrandCard';
import { CategoryCard } from '@/components/commerce/CategoryCard';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { AppHeader } from '@/components/layout/AppHeader';
import { SectionHeader } from '@/components/layout/SectionHeader';
import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { FilterChip } from '@/components/ui/FilterChip';
import { BrandsSkeleton } from '@/features/brands';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { resolveCategoryIcon } from '../constants';
import { useCategoriesHubScreen } from '../hooks';
import { CategoriesSkeleton } from './CategoriesSkeleton';

const CATEGORY_COLUMNS = 2;
const BRAND_COLUMNS = 3;

export function CategoriesHubScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const {
    greeting,
    categories,
    subCategories,
    hasMoreSubCategories,
    isFetchingMoreSubCategories,
    brands,
    isRefreshing,
    isCategoriesLoading,
    isCategoriesError,
    categoriesError,
    isBrandsLoading,
    isBrandsError,
    brandsError,
    handlers,
  } = useCategoriesHubScreen();

  const categoryHalfGap = theme.spacing.md / 2;
  const brandHalfGap = theme.spacing.sm / 2;

  return (
    <ScreenContainer
      scroll={false}
      padded={false}
      backgroundVariant="secondary"
      edges={['top', 'left', 'right']}
    >
      <AppHeader
        greeting={greeting}
        languageLabel={t('auth.languageToggle')}
        onToggleLanguage={handlers.handleToggleLanguage}
        onNotificationPress={handlers.handleNotificationPress}
      />

      <ScrollView
        style={styles.flex}
        contentContainerStyle={{
          paddingHorizontal: theme.spacing.screenPadding,
          paddingTop: theme.spacing.lg,
          paddingBottom: theme.spacing.xxxl,
          gap: theme.spacing.section,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => {
              void handlers.handleRefresh();
            }}
            tintColor={theme.colors.accentBrand}
            colors={[theme.colors.accentBrand]}
          />
        }
      >
        <View style={{ gap: theme.spacing.xs }}>
          <AppText variant="display" color="textPrimary">
            {t('categories.hubTitle')}
          </AppText>
          <AppText variant="body" color="textSecondary">
            {t('categories.hubSubtitle')}
          </AppText>
        </View>

        <View style={{ gap: theme.spacing.md }}>
          <SectionHeader
            size="lg"
            title={t('categories.allTitle')}
            actionLabel={t('categories.seeAll')}
            onActionPress={handlers.handleBrowseAllCategories}
          />
          {isCategoriesLoading ? (
            <CategoriesSkeleton count={6} />
          ) : isCategoriesError ? (
            <ErrorState
              error={categoriesError}
              title={t('categories.errorTitle')}
              onRetry={handlers.handleRetryCategories}
            />
          ) : categories.length === 0 ? (
            <EmptyState
              compact
              layout="card"
              icon={Grid2x2}
              title={t('categories.emptyTitle')}
              description={t('categories.emptySubtitle')}
            />
          ) : (
            <View
              style={[
                styles.grid,
                {
                  marginHorizontal: -categoryHalfGap,
                },
              ]}
            >
              {categories.map((category) => (
                <View
                  key={category._id}
                  style={{
                    width: `${100 / CATEGORY_COLUMNS}%`,
                    paddingHorizontal: categoryHalfGap,
                    paddingBottom: theme.spacing.md,
                  }}
                >
                  <CategoryCard
                    variant="tile"
                    title={category.name}
                    icon={resolveCategoryIcon(category.slug || category.name)}
                    imageSource={category.image ? { uri: category.image } : undefined}
                    onPress={() => handlers.handleCategoryPress(category)}
                    style={styles.cardFill}
                  />
                </View>
              ))}
            </View>
          )}
        </View>

        {subCategories.length > 0 ? (
          <View style={{ gap: theme.spacing.md }}>
            <SectionHeader size="md" title={t('categories.subCategoriesTitle')} />
            <View style={[styles.chipCloud, { gap: theme.spacing.sm }]}>
              {subCategories.map((subCategory) => (
                <FilterChip
                  key={subCategory._id}
                  label={subCategory.name}
                  onPress={() => handlers.handleSubCategoryPress(subCategory)}
                />
              ))}
              {hasMoreSubCategories ? (
                <AppButton
                  variant="secondary"
                  size="sm"
                  label={t('categories.loadMoreSubCategories')}
                  loading={isFetchingMoreSubCategories}
                  disabled={isFetchingMoreSubCategories}
                  onPress={handlers.handleLoadMoreSubCategories}
                />
              ) : null}
            </View>
          </View>
        ) : null}

        <View style={{ gap: theme.spacing.md }}>
          <SectionHeader
            size="lg"
            title={t('categories.brandsTitle')}
            actionLabel={t('categories.brandsBrowseAll')}
            onActionPress={handlers.handleBrowseAllBrands}
          />

          {isBrandsLoading ? (
            <BrandsSkeleton count={6} />
          ) : isBrandsError ? (
            <ErrorState
              compact
              error={brandsError}
              title={t('brands.errorTitle')}
              onRetry={handlers.handleRetryBrands}
            />
          ) : brands.length === 0 ? (
            <EmptyState
              compact
              layout="card"
              icon={Award}
              title={t('brands.emptyTitle')}
              description={t('brands.emptySubtitle')}
            />
          ) : (
            <View
              style={[
                styles.grid,
                {
                  marginHorizontal: -brandHalfGap,
                },
              ]}
            >
              {brands.map((brand) => (
                <View
                  key={brand._id}
                  style={{
                    width: `${100 / BRAND_COLUMNS}%`,
                    paddingHorizontal: brandHalfGap,
                    paddingBottom: theme.spacing.sm,
                  }}
                >
                  <BrandCard
                    variant="icon"
                    name={brand.name}
                    imageSource={brand.image ? { uri: brand.image } : undefined}
                    onPress={() => handlers.handleBrandPress(brand)}
                    style={styles.cardFill}
                  />
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  chipCloud: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cardFill: {
    width: '100%',
  },
});
