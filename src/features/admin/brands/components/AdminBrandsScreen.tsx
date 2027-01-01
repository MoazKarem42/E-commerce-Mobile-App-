import { FlashList, type ListRenderItemInfo } from '@shopify/flash-list';
import { Search, Tag } from 'lucide-react-native';
import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { ConfirmationDialog } from '@/components/feedback/ConfirmationDialog';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator';
import { SearchInput } from '@/components/forms/SearchInput';
import { DEFAULT_END_REACHED_THRESHOLD } from '@/constants/pagination';
import { AdminBottomNav, AdminHeader } from '@/features/admin/shared';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { useAdminBrandsScreen } from '../hooks';
import type { BrandDto } from '../types';
import { AdminBrandRow } from './AdminBrandRow';
import { AdminBrandsSkeleton } from './AdminBrandsSkeleton';

export function AdminBrandsScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const {
    brands,
    totalCount,
    searchQuery,
    isSearching,
    isInitialLoading,
    isErrorState,
    isRefreshing,
    isSearchUpdating,
    isFetchingNextPage,
    error,
    brandToDelete,
    isDeleting,
    handlers,
  } = useAdminBrandsScreen();

  const headerTitle =
    totalCount !== undefined
      ? t('admin.brands.titleWithCount', { count: totalCount })
      : t('admin.brands.title');

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<BrandDto>) => (
      <View style={{ paddingBottom: theme.spacing.sm }}>
        <AdminBrandRow
          brand={item}
          onEdit={handlers.onEditBrand}
          onDelete={handlers.onRequestDelete}
          disabled={isDeleting}
        />
      </View>
    ),
    [handlers.onEditBrand, handlers.onRequestDelete, isDeleting, theme.spacing.sm],
  );

  const keyExtractor = useCallback((item: BrandDto) => item._id, []);

  const renderEmpty = useCallback(() => {
    if (isSearching) {
      return (
        <EmptyState
          icon={Search}
          title={t('admin.common.noResults')}
          description={t('admin.common.noResultsSubtitle')}
          actionLabel={t('brands.clearSearch')}
          onAction={handlers.onClearSearch}
        />
      );
    }

    return (
      <EmptyState
        icon={Tag}
        tone="brand"
        title={t('admin.brands.emptyTitle')}
        description={t('admin.brands.emptySubtitle')}
        actionLabel={t('admin.brands.createTitle')}
        actionVariant="primary"
        onAction={handlers.onAddBrand}
      />
    );
  }, [handlers.onAddBrand, handlers.onClearSearch, isSearching, t]);

  const renderFooter = useCallback(() => {
    if (!isFetchingNextPage) {
      return null;
    }

    return (
      <View style={[styles.footer, { paddingVertical: theme.spacing.lg }]}>
        <LoadingIndicator size="sm" label={t('admin.common.loadingMore')} />
      </View>
    );
  }, [isFetchingNextPage, t, theme.spacing.lg]);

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
        onAddPress={handlers.onAddBrand}
        showStoreButton
      />

      <View
        style={[
          styles.searchContainer,
          {
            paddingHorizontal: theme.spacing.screenPadding,
            paddingTop: theme.spacing.md,
            paddingBottom: theme.spacing.md,
          },
        ]}
      >
        <SearchInput
          value={searchQuery}
          onChangeText={handlers.onSearchChange}
          onClear={handlers.onClearSearch}
          placeholder={t('admin.brands.searchPlaceholder')}
          clearAccessibilityLabel={t('brands.clearSearch')}
          loading={isSearchUpdating}
        />
      </View>

      <View style={styles.content}>
        {isInitialLoading ? (
          <View style={{ paddingHorizontal: theme.spacing.screenPadding }}>
            <AdminBrandsSkeleton count={6} />
          </View>
        ) : isErrorState ? (
          <View style={{ paddingHorizontal: theme.spacing.screenPadding }}>
            <ErrorState
              error={error}
              title={t('admin.errors.loadFailed')}
              retryLabel={t('admin.common.retry')}
              onRetry={handlers.onRetry}
            />
          </View>
        ) : (
          <FlashList
            data={brands}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            onEndReached={handlers.onEndReached}
            onEndReachedThreshold={DEFAULT_END_REACHED_THRESHOLD}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: theme.spacing.screenPadding,
              paddingBottom: theme.spacing.xl,
            }}
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={handlers.onRefresh}
                tintColor={theme.colors.accentBrand}
                colors={[theme.colors.accentBrand]}
              />
            }
            ListEmptyComponent={renderEmpty}
            ListFooterComponent={renderFooter}
          />
        )}
      </View>

      <AdminBottomNav activeTab="brands" />

      <ConfirmationDialog
        visible={brandToDelete !== null}
        tone="danger"
        title={t('admin.brands.deleteTitle')}
        description={t('admin.brands.deleteMessage')}
        cancelLabel={t('admin.common.cancel')}
        confirmLabel={isDeleting ? t('admin.common.deleting') : t('admin.common.delete')}
        loading={isDeleting}
        onCancel={handlers.onCancelDelete}
        onConfirm={handlers.onConfirmDelete}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  searchContainer: {
    width: '100%',
  },
  content: {
    flex: 1,
    width: '100%',
  },
  footer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
