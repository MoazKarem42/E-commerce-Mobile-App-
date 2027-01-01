import { FlashList } from '@shopify/flash-list';
import { PackagePlus, SlidersHorizontal } from 'lucide-react-native';
import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { ConfirmationDialog } from '@/components/feedback/ConfirmationDialog';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { SearchInput } from '@/components/forms/SearchInput';
import { IconButton } from '@/components/ui/IconButton';
import { AdminBottomNav, AdminHeader, AdminPaginationBar } from '@/features/admin/shared';
import type { ProductListItemDto } from '@/features/products';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { useAdminProductsScreen } from '../hooks';
import { AdminProductRow } from './AdminProductRow';
import { AdminProductsFilterSheet } from './AdminProductsFilterSheet';
import { AdminProductsSkeleton } from './AdminProductsSkeleton';

export function AdminProductsScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const {
    listRef,
    searchInput,
    filters,
    activeFilterCount,
    hasSearchOrFilters,
    isFilterSheetOpen,
    items,
    page,
    pageSize,
    totalPages,
    totalItems,
    totalCount,
    hasNextPage,
    hasPreviousPage,
    isFetchingPage,
    categoryOptions,
    brandOptions,
    categoryNameById,
    brandNameById,
    isCategoriesLoading,
    isBrandsLoading,
    isInitialLoading,
    isRefreshing,
    isErrorState,
    errorMessage,
    productToDelete,
    isDeleting,
    handlers,
  } = useAdminProductsScreen();

  const keyExtractor = useCallback((item: ProductListItemDto) => item._id, []);

  const renderItem = useCallback(
    ({ item }: { item: ProductListItemDto }) => (
      <View style={{ paddingBottom: theme.spacing.listGap }}>
        <AdminProductRow
          product={item}
          categoryName={categoryNameById[item.category]}
          brandName={brandNameById[item.brand]}
          onEdit={handlers.onEditProduct}
          onDelete={handlers.onRequestDelete}
        />
      </View>
    ),
    [
      brandNameById,
      categoryNameById,
      handlers.onEditProduct,
      handlers.onRequestDelete,
      theme.spacing.listGap,
    ],
  );

  const renderEmpty = useCallback(() => {
    if (hasSearchOrFilters) {
      return (
        <EmptyState
          layout="card"
          title={t('admin.common.noResults')}
          description={t('admin.common.noResultsSubtitle')}
          actionLabel={t('admin.common.clearFilters')}
          actionVariant="secondary"
          onAction={handlers.onClearAllSearchAndFilters}
        />
      );
    }

    return (
      <EmptyState
        layout="card"
        tone="brand"
        icon={PackagePlus}
        title={t('admin.products.emptyTitle')}
        description={t('admin.products.emptySubtitle')}
        actionLabel={t('admin.products.createTitle')}
        actionVariant="primary"
        onAction={handlers.onAddProduct}
      />
    );
  }, [handlers.onAddProduct, handlers.onClearAllSearchAndFilters, hasSearchOrFilters, t]);

  const headerTitle =
    totalCount !== undefined
      ? t('admin.products.titleWithCount', { count: totalCount })
      : t('admin.products.title');

  return (
    <ScreenContainer
      scroll={false}
      padded={false}
      backgroundVariant="primary"
      edges={['left', 'right']}
    >
      <AdminHeader
        variant="tab"
        eyebrow={t('admin.nav.catalogEyebrow')}
        title={headerTitle}
        addLabel={t('admin.common.add')}
        onAddPress={handlers.onAddProduct}
        showStoreButton
      />

      <View
        style={[
          styles.searchRow,
          {
            paddingHorizontal: theme.spacing.screenPadding,
            paddingTop: theme.spacing.md,
            paddingBottom: theme.spacing.md,
            gap: theme.spacing.sm,
          },
        ]}
      >
        <View style={styles.searchInputWrap}>
          <SearchInput
            value={searchInput}
            onChangeText={handlers.onChangeSearch}
            onClear={handlers.onClearSearch}
            placeholder={t('admin.products.searchPlaceholder')}
          />
        </View>

        <IconButton
          icon={SlidersHorizontal}
          accessibilityLabel={t('admin.common.filters')}
          variant="surface"
          size="md"
          shape="rounded"
          active={activeFilterCount > 0}
          badgeText={activeFilterCount > 0 ? String(activeFilterCount) : undefined}
          onPress={handlers.onOpenFilters}
        />
      </View>

      <View style={styles.listWrap}>
        {isInitialLoading ? (
          <View
            style={{
              paddingHorizontal: theme.spacing.screenPadding,
              paddingBottom: theme.spacing.xxl,
            }}
          >
            <AdminProductsSkeleton />
          </View>
        ) : isErrorState ? (
          <View style={{ paddingHorizontal: theme.spacing.screenPadding }}>
            <ErrorState
              title={t('admin.errors.loadFailed')}
              description={errorMessage}
              onRetry={handlers.onRetry}
              retryLabel={t('admin.common.retry')}
            />
          </View>
        ) : (
          <FlashList
            ref={listRef}
            data={items}
            keyExtractor={keyExtractor}
            renderItem={renderItem}
            ListEmptyComponent={renderEmpty}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: theme.spacing.screenPadding,
              paddingBottom: theme.spacing.xxl,
            }}
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={handlers.onRefresh}
                tintColor={theme.colors.accentBrand}
                colors={[theme.colors.accentBrand]}
              />
            }
          />
        )}
      </View>

      {!isInitialLoading && !isErrorState ? (
        <AdminPaginationBar
          page={page}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={pageSize}
          hasNextPage={hasNextPage}
          hasPreviousPage={hasPreviousPage}
          isLoading={isFetchingPage}
          onPageChange={handlers.onPageChange}
        />
      ) : null}

      <AdminBottomNav activeTab="products" />

      <AdminProductsFilterSheet
        visible={isFilterSheetOpen}
        appliedFilters={filters}
        categoryOptions={categoryOptions}
        brandOptions={brandOptions}
        isCategoriesLoading={isCategoriesLoading}
        isBrandsLoading={isBrandsLoading}
        onApply={handlers.onApplyFilters}
        onReset={handlers.onResetFilters}
        onClose={handlers.onCloseFilters}
      />

      <ConfirmationDialog
        visible={productToDelete !== null}
        title={t('admin.products.deleteTitle')}
        description={t('admin.products.deleteMessage')}
        confirmLabel={t('admin.common.delete')}
        cancelLabel={t('admin.common.cancel')}
        tone="danger"
        loading={isDeleting}
        onConfirm={handlers.onConfirmDelete}
        onCancel={handlers.onCancelDelete}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchInputWrap: {
    flex: 1,
    minWidth: 0,
  },
  listWrap: {
    flex: 1,
  },
});
