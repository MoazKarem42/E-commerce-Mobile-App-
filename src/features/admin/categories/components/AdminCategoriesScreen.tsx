import { FlashList, type ListRenderItemInfo } from '@shopify/flash-list';
import { FolderTree, Layers, Search } from 'lucide-react-native';
import React, { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { ConfirmationDialog } from '@/components/feedback/ConfirmationDialog';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator';
import { SearchInput } from '@/components/forms/SearchInput';
import { SegmentedControl, type SegmentedOption } from '@/components/forms/SegmentedControl';
import { AppText } from '@/components/ui/AppText';
import { DEFAULT_END_REACHED_THRESHOLD } from '@/constants/pagination';
import { AdminBottomNav, AdminHeader } from '@/features/admin/shared';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { type AdminCategoryListItem, useAdminCategoriesScreen } from '../hooks';
import type { AdminCategoryTab } from '../types';
import { AdminCategoriesSkeleton } from './AdminCategoriesSkeleton';
import { AdminCategoryRow } from './AdminCategoryRow';

export function AdminCategoriesScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const {
    activeTab,
    items,
    categoriesCount,
    subCategoriesCount,
    searchQuery,
    isSearching,
    isInitialLoading,
    isErrorState,
    isRefreshing,
    isSearchUpdating,
    isFetchingNextPage,
    hasNextPage,
    error,
    deleteTarget,
    isDeleting,
    handlers,
  } = useAdminCategoriesScreen();

  const tabOptions = useMemo<readonly SegmentedOption<AdminCategoryTab>[]>(
    () => [
      {
        value: 'category',
        label:
          categoriesCount !== undefined
            ? `${t('admin.categories.tabs.categories')} (${categoriesCount})`
            : t('admin.categories.tabs.categories'),
      },
      {
        value: 'subcategory',
        label:
          subCategoriesCount !== undefined
            ? `${t('admin.categories.tabs.subCategories')} (${subCategoriesCount})`
            : t('admin.categories.tabs.subCategories'),
      },
    ],
    [categoriesCount, subCategoriesCount, t],
  );

  const renderItem = useCallback(
    ({ item: entry }: ListRenderItemInfo<AdminCategoryListItem>) => (
      <View style={{ paddingBottom: theme.spacing.listGap }}>
        {entry.type === 'category' ? (
          <AdminCategoryRow
            type="category"
            item={entry.item}
            disabled={isDeleting}
            onEdit={handlers.onEditCategory}
            onDelete={handlers.onRequestDeleteCategory}
          />
        ) : (
          <AdminCategoryRow
            type="subcategory"
            item={entry.item}
            parentName={entry.parentName}
            disabled={isDeleting}
            onEdit={handlers.onEditSubCategory}
            onDelete={handlers.onRequestDeleteSubCategory}
          />
        )}
      </View>
    ),
    [
      handlers.onEditCategory,
      handlers.onEditSubCategory,
      handlers.onRequestDeleteCategory,
      handlers.onRequestDeleteSubCategory,
      isDeleting,
      theme.spacing.listGap,
    ],
  );

  const keyExtractor = useCallback(
    (entry: AdminCategoryListItem) => `${entry.type}-${entry.item._id}`,
    [],
  );

  const renderFooter = useCallback(() => {
    if (isFetchingNextPage) {
      return (
        <View style={[styles.footer, { paddingVertical: theme.spacing.lg }]}>
          <LoadingIndicator size="sm" label={t('admin.common.loadingMore')} />
        </View>
      );
    }

    if (!hasNextPage && items.length > 0) {
      return (
        <View style={[styles.footer, { paddingVertical: theme.spacing.lg }]}>
          <AppText variant="caption" color="textMuted" align="center">
            {t('categories.endOfList')}
          </AppText>
        </View>
      );
    }

    return null;
  }, [hasNextPage, isFetchingNextPage, items.length, t, theme.spacing.lg]);

  const renderEmpty = useCallback(() => {
    if (isSearching) {
      return (
        <EmptyState
          icon={Search}
          title={t('admin.common.noResults')}
          description={t('admin.common.noResultsSubtitle')}
          actionLabel={t('categories.clearSearch')}
          onAction={handlers.onClearSearch}
        />
      );
    }

    if (activeTab === 'category') {
      return (
        <EmptyState
          icon={FolderTree}
          title={t('admin.categories.emptyCategoriesTitle')}
          description={t('admin.categories.emptyCategoriesSubtitle')}
          actionLabel={t('admin.categories.createCategoryTitle')}
          actionVariant="primary"
          onAction={handlers.onAdd}
        />
      );
    }

    return (
      <EmptyState
        icon={Layers}
        title={t('admin.categories.emptySubCategoriesTitle')}
        description={t('admin.categories.emptySubCategoriesSubtitle')}
        actionLabel={t('admin.categories.createSubCategoryTitle')}
        actionVariant="primary"
        onAction={handlers.onAdd}
      />
    );
  }, [activeTab, handlers.onAdd, handlers.onClearSearch, isSearching, t]);

  const handleRefresh = useCallback(() => {
    void handlers.onRefresh();
  }, [handlers]);

  const searchPlaceholder =
    activeTab === 'category'
      ? t('admin.categories.searchCategoriesPlaceholder')
      : t('admin.categories.searchSubCategoriesPlaceholder');

  const deleteTitle =
    deleteTarget?.type === 'subcategory'
      ? t('admin.categories.deleteSubCategoryTitle')
      : t('admin.categories.deleteCategoryTitle');

  const deleteMessage =
    deleteTarget?.type === 'subcategory'
      ? t('admin.categories.deleteSubCategoryMessage')
      : t('admin.categories.deleteCategoryMessage');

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
        title={t('admin.categories.title')}
        addLabel={t('admin.common.add')}
        onAddPress={handlers.onAdd}
        showStoreButton
      />

      <View
        style={[
          styles.controls,
          {
            paddingHorizontal: theme.spacing.screenPadding,
            paddingTop: theme.spacing.md,
            paddingBottom: theme.spacing.md,
            gap: theme.spacing.md,
          },
        ]}
      >
        <SegmentedControl options={tabOptions} value={activeTab} onChange={handlers.onTabChange} />

        <SearchInput
          value={searchQuery}
          onChangeText={handlers.onSearchChange}
          onClear={handlers.onClearSearch}
          placeholder={searchPlaceholder}
          clearAccessibilityLabel={t('categories.clearSearch')}
          loading={isSearchUpdating}
        />
      </View>

      <View style={styles.listArea}>
        {isInitialLoading ? (
          <View style={{ paddingHorizontal: theme.spacing.screenPadding }}>
            <AdminCategoriesSkeleton count={6} />
          </View>
        ) : isErrorState ? (
          <View style={{ paddingHorizontal: theme.spacing.screenPadding }}>
            <ErrorState
              error={error}
              title={t('admin.errors.loadFailed')}
              onRetry={handlers.onRetry}
            />
          </View>
        ) : (
          <FlashList
            data={items}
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
                onRefresh={handleRefresh}
                tintColor={theme.colors.accentBrand}
                colors={[theme.colors.accentBrand]}
              />
            }
            ListEmptyComponent={renderEmpty}
            ListFooterComponent={renderFooter}
          />
        )}
      </View>

      <AdminBottomNav activeTab="categories" />

      <ConfirmationDialog
        visible={Boolean(deleteTarget)}
        title={deleteTitle}
        description={deleteMessage}
        tone="danger"
        cancelLabel={t('admin.common.cancel')}
        confirmLabel={t('admin.common.delete')}
        loading={isDeleting}
        onCancel={handlers.onCancelDelete}
        onConfirm={handlers.onConfirmDelete}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  controls: {
    width: '100%',
  },
  listArea: {
    flex: 1,
    width: '100%',
  },
  footer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
