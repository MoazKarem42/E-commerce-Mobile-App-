import { FlashList } from '@shopify/flash-list';
import { PackageSearch, SlidersHorizontal } from 'lucide-react-native';
import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, RefreshControl, StyleSheet, View } from 'react-native';

import { ProductCard } from '@/components/commerce/ProductCard';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator';
import { SearchInput } from '@/components/forms/SearchInput';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { AppText } from '@/components/ui/AppText';
import { DEFAULT_END_REACHED_THRESHOLD } from '@/constants/pagination';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { useProductListingScreen } from '../hooks/useProductListingScreen';
import { getEffectivePrice } from '../services';
import type { ProductListItemDto } from '../types';
import { ActiveFilterBar } from './ActiveFilterBar';
import { FilterBottomSheet } from './FilterBottomSheet';
import { ProductGridSkeleton } from './ProductGridSkeleton';

export function ProductListingScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const {
    searchInput,
    filters,
    items,
    wishlistIds,
    totalCount,
    categories,
    brands,
    isCategoriesLoading,
    isBrandsLoading,
    hasMoreCategories,
    isFetchingMoreCategories,
    onLoadMoreCategories,
    hasMoreBrands,
    isFetchingMoreBrands,
    onLoadMoreBrands,
    activeFilters,
    activeFilterCount,
    hasSearchOrFilters,
    isFilterSheetOpen,
    isInitialLoading,
    isRefreshing,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    isErrorState,
    errorMessage,
    handlers,
  } = useProductListingScreen();

  const halfGutter = theme.spacing.listGap / 2;

  const renderProduct = useCallback(
    ({ item }: { item: ProductListItemDto }) => {
      const { currentPrice, originalPrice, discountPercent } = getEffectivePrice(item);
      const colors = item.availableColors ?? [];
      const subtitle = colors.length > 0 ? colors.join(', ') : undefined;
      const isWishlisted = wishlistIds.has(item._id);

      return (
        <View
          style={{
            flex: 1,
            paddingHorizontal: halfGutter,
            paddingBottom: theme.spacing.listGap,
          }}
        >
          <ProductCard
            variant="grid"
            title={item.title}
            imageSource={item.imageCover ? { uri: item.imageCover } : undefined}
            subtitle={subtitle}
            price={currentPrice}
            originalPrice={originalPrice}
            discountPercent={discountPercent}
            rating={item.ratingsAverage}
            reviewCount={item.ratingsQuantity}
            wishlisted={isWishlisted}
            outOfStock={item.quantity <= 0}
            outOfStockLabel={t('common.outOfStock')}
            wishlistLabel={
              isWishlisted ? t('common.removeFromWishlist') : t('common.addToWishlist')
            }
            quickViewLabel={t('quickView.triggerLabel', { title: item.title })}
            onPress={() => handlers.handleProductPress(item._id)}
            onToggleWishlist={() => handlers.handleToggleWishlist(item)}
            onQuickView={() => handlers.handleQuickViewProduct(item)}
          />
        </View>
      );
    },
    [halfGutter, handlers, t, theme.spacing.listGap, wishlistIds],
  );

  const keyExtractor = useCallback((item: ProductListItemDto) => item._id, []);

  const listHeaderContent = (
    <View
      style={{
        gap: theme.spacing.md,
        paddingBottom: theme.spacing.md,
      }}
    >
      <View style={{ paddingHorizontal: theme.spacing.screenPadding }}>
        <SearchInput
          value={searchInput}
          onChangeText={handlers.handleSearchChange}
          onClear={handlers.handleClearSearch}
          placeholder={t('products.searchPlaceholder')}
          clearAccessibilityLabel={t('common.clear')}
          loading={isFetching && !isInitialLoading && !isRefreshing}
        />
      </View>

      <View
        style={[
          styles.metaRow,
          {
            paddingHorizontal: theme.spacing.screenPadding,
          },
        ]}
      >
        <AppText variant="bodySmall" color="textSecondary" tabularNums>
          {t('products.resultsCount', { count: totalCount })}
        </AppText>
      </View>

      <ActiveFilterBar
        filters={activeFilters}
        onClearAll={handlers.handleClearAllFiltersAndSearch}
      />
    </View>
  );

  const renderListHeader = useCallback(
    () => (
      <View style={{ marginHorizontal: -(theme.spacing.screenPadding - halfGutter) }}>
        <View
          style={{
            gap: theme.spacing.md,
            paddingBottom: theme.spacing.md,
          }}
        >
          <View style={{ paddingHorizontal: theme.spacing.screenPadding }}>
            <SearchInput
              value={searchInput}
              onChangeText={handlers.handleSearchChange}
              onClear={handlers.handleClearSearch}
              placeholder={t('products.searchPlaceholder')}
              clearAccessibilityLabel={t('common.clear')}
              loading={isFetching && !isInitialLoading && !isRefreshing}
            />
          </View>

          <View
            style={[
              styles.metaRow,
              {
                paddingHorizontal: theme.spacing.screenPadding,
              },
            ]}
          >
            <AppText variant="bodySmall" color="textSecondary" tabularNums>
              {t('products.resultsCount', { count: totalCount })}
            </AppText>
          </View>

          <ActiveFilterBar
            filters={activeFilters}
            onClearAll={handlers.handleClearAllFiltersAndSearch}
          />
        </View>
      </View>
    ),
    [
      activeFilters,
      halfGutter,
      handlers.handleClearAllFiltersAndSearch,
      handlers.handleClearSearch,
      handlers.handleSearchChange,
      isFetching,
      isInitialLoading,
      isRefreshing,
      searchInput,
      t,
      theme.spacing.md,
      theme.spacing.screenPadding,
      totalCount,
    ],
  );

  const renderListFooter = useCallback(() => {
    if (isFetchingNextPage) {
      return (
        <View style={[styles.footerContainer, { paddingVertical: theme.spacing.lg }]}>
          <LoadingIndicator size="sm" label={t('products.loadingMore')} />
        </View>
      );
    }
    if (!hasNextPage && items.length > 0) {
      return (
        <View style={[styles.footerContainer, { paddingVertical: theme.spacing.lg }]}>
          <AppText variant="caption" color="textMuted" align="center">
            {t('products.endOfList')}
          </AppText>
        </View>
      );
    }
    return null;
  }, [hasNextPage, isFetchingNextPage, items.length, t, theme.spacing.lg]);

  const renderListEmpty = useCallback(
    () => (
      <View
        style={{
          paddingHorizontal: halfGutter,
          paddingTop: theme.spacing.xl,
        }}
      >
        <EmptyState
          icon={PackageSearch}
          title={hasSearchOrFilters ? t('products.emptyFilteredTitle') : t('products.emptyTitle')}
          description={
            hasSearchOrFilters ? t('products.emptyFilteredSubtitle') : t('products.emptySubtitle')
          }
          actionLabel={hasSearchOrFilters ? t('products.clearFilters') : undefined}
          onAction={hasSearchOrFilters ? handlers.handleClearAllFiltersAndSearch : undefined}
        />
      </View>
    ),
    [halfGutter, handlers.handleClearAllFiltersAndSearch, hasSearchOrFilters, t, theme.spacing.xl],
  );

  const filterButton = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('products.a11y.filter')}
      hitSlop={theme.sizing.hitSlop.sm}
      onPress={handlers.handleOpenFilterSheet}
      style={({ pressed }) => [
        styles.filterButton,
        {
          backgroundColor:
            activeFilterCount > 0 ? theme.colors.accentSoft : theme.colors.surfaceControl,
          borderColor: activeFilterCount > 0 ? theme.colors.accentBorder : theme.colors.border,
          borderRadius: theme.radius.control,
          borderWidth: theme.sizing.borderWidth,
          paddingHorizontal: theme.spacing.sm + 2,
          gap: theme.spacing.xs,
          opacity: pressed ? 0.78 : 1,
        },
      ]}
    >
      <SlidersHorizontal
        size={theme.sizing.iconSize.sm}
        color={activeFilterCount > 0 ? theme.colors.accentText : theme.colors.textPrimary}
        strokeWidth={1.75}
      />
      <AppText
        variant="label"
        color={activeFilterCount > 0 ? 'accentText' : 'textPrimary'}
        numberOfLines={1}
      >
        {t('products.filterButton')}
      </AppText>
      {activeFilterCount > 0 ? (
        <View
          style={[
            styles.filterBadge,
            {
              backgroundColor: theme.colors.accent,
              borderRadius: theme.radius.pill,
            },
          ]}
        >
          <AppText variant="caption" color="accentForeground" weight="bold" tabularNums>
            {activeFilterCount}
          </AppText>
        </View>
      ) : null}
    </Pressable>
  );

  return (
    <ScreenContainer scroll={false} padded={false} backgroundVariant="primary">
      <ScreenHeader
        variant="stack"
        title={t('products.title')}
        showBack
        onBackPress={handlers.handleBack}
        rightSlot={filterButton}
      />

      {isInitialLoading ? (
        <View style={[styles.flexOne, { paddingTop: theme.spacing.md }]}>
          {listHeaderContent}
          <ProductGridSkeleton count={6} />
        </View>
      ) : isErrorState ? (
        <View
          style={[
            styles.flexOne,
            {
              paddingHorizontal: theme.spacing.screenPadding,
              paddingTop: theme.spacing.xl,
            },
          ]}
        >
          <ErrorState
            title={t('products.errorTitle')}
            description={errorMessage}
            onRetry={handlers.handleRetry}
          />
        </View>
      ) : (
        <FlashList
          data={items}
          numColumns={2}
          keyExtractor={keyExtractor}
          renderItem={renderProduct}
          ListHeaderComponent={renderListHeader}
          ListFooterComponent={renderListFooter}
          ListEmptyComponent={renderListEmpty}
          contentContainerStyle={{
            paddingTop: theme.spacing.md,
            paddingBottom: theme.spacing.xxxl,
            paddingHorizontal: theme.spacing.screenPadding - halfGutter,
          }}
          onEndReached={handlers.handleLoadMore}
          onEndReachedThreshold={DEFAULT_END_REACHED_THRESHOLD}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handlers.handleRefresh}
              tintColor={theme.colors.accentBrand}
              colors={[theme.colors.accentBrand]}
            />
          }
        />
      )}

      <FilterBottomSheet
        visible={isFilterSheetOpen}
        onClose={handlers.handleCloseFilterSheet}
        appliedFilters={filters}
        categories={categories}
        brands={brands}
        isCategoriesLoading={isCategoriesLoading}
        isBrandsLoading={isBrandsLoading}
        hasMoreCategories={hasMoreCategories}
        isFetchingMoreCategories={isFetchingMoreCategories}
        onLoadMoreCategories={onLoadMoreCategories}
        hasMoreBrands={hasMoreBrands}
        isFetchingMoreBrands={isFetchingMoreBrands}
        onLoadMoreBrands={onLoadMoreBrands}
        onApply={handlers.handleApplyFilters}
        onReset={handlers.handleResetFilters}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flexOne: {
    flex: 1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  footerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterButton: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadge: {
    minWidth: 18,
    height: 18,
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
