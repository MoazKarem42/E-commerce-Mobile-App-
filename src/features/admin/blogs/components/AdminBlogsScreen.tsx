import { FlashList, type ListRenderItemInfo } from '@shopify/flash-list';
import { BookOpen, Search } from 'lucide-react-native';
import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { ConfirmationDialog } from '@/components/feedback/ConfirmationDialog';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { SearchInput } from '@/components/forms/SearchInput';
import { FilterChip, Pagination } from '@/components/ui';
import { AdminHeader } from '@/features/admin/shared';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { useAdminBlogsScreen } from '../hooks';
import type { BlogDto } from '../types';
import { AdminBlogRow } from './AdminBlogRow';
import { AdminBlogsSkeleton } from './AdminBlogsSkeleton';

export function AdminBlogsScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const {
    listRef,
    articles,
    categoryChips,
    page,
    pageSize,
    totalPages,
    totalCount,
    hasNextPage,
    hasPreviousPage,
    searchQuery,
    hasActiveFilters,
    isInitialLoading,
    isErrorState,
    isRefreshing,
    isFetchingPage,
    error,
    blogToDelete,
    isDeleting,
    formatDate,
    handlers,
  } = useAdminBlogsScreen();

  const headerTitle =
    totalCount !== undefined && !hasActiveFilters
      ? t('admin.blogs.titleWithCount', { count: totalCount })
      : t('admin.blogs.title');

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<BlogDto>) => (
      <View style={{ paddingBottom: theme.spacing.sm }}>
        <AdminBlogRow
          blog={item}
          formattedDate={formatDate(item.createdAt)}
          onEdit={handlers.onEditBlog}
          onDelete={handlers.onRequestDelete}
          disabled={isDeleting}
        />
      </View>
    ),
    [formatDate, handlers.onEditBlog, handlers.onRequestDelete, isDeleting, theme.spacing.sm],
  );

  const keyExtractor = useCallback((item: BlogDto) => item._id, []);

  const renderEmpty = useCallback(() => {
    if (hasActiveFilters) {
      return (
        <EmptyState
          icon={Search}
          title={t('admin.blogs.noResultsTitle')}
          description={t('admin.blogs.noResultsSubtitle')}
          actionLabel={t('admin.common.clearFilters')}
          onAction={handlers.onClearFilters}
        />
      );
    }

    return (
      <EmptyState
        icon={BookOpen}
        tone="brand"
        title={t('admin.blogs.emptyTitle')}
        description={t('admin.blogs.emptySubtitle')}
        actionLabel={t('admin.blogs.createTitle')}
        actionVariant="primary"
        onAction={handlers.onAddBlog}
      />
    );
  }, [handlers.onAddBlog, handlers.onClearFilters, hasActiveFilters, t]);

  return (
    <ScreenContainer
      scroll={false}
      padded={false}
      backgroundVariant="primary"
      edges={['bottom', 'left', 'right']}
    >
      <AdminHeader
        variant="subpage"
        eyebrow={t('admin.nav.managementEyebrow')}
        title={headerTitle}
        onBackPress={handlers.onBack}
        addLabel={t('admin.common.add')}
        onAddPress={handlers.onAddBlog}
      />

      <View
        style={[
          styles.controlsContainer,
          {
            paddingTop: theme.spacing.md,
            paddingBottom: theme.spacing.md,
            gap: theme.spacing.sm,
          },
        ]}
      >
        <View style={{ paddingHorizontal: theme.spacing.screenPadding }}>
          <SearchInput
            value={searchQuery}
            onChangeText={handlers.onSearchChange}
            onClear={handlers.onClearSearch}
            placeholder={t('admin.blogs.searchPlaceholder')}
            clearAccessibilityLabel={t('components.clearSearch')}
            loading={isFetchingPage && searchQuery.trim().length > 0}
          />
        </View>

        {categoryChips.length > 1 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[
              styles.chipsRow,
              {
                paddingHorizontal: theme.spacing.screenPadding,
                gap: theme.spacing.xs,
              },
            ]}
          >
            {categoryChips.map((chip) => (
              <FilterChip
                key={chip.key}
                label={chip.label}
                selected={chip.selected}
                onPress={() => handlers.onSelectCategory(chip.value)}
              />
            ))}
          </ScrollView>
        ) : null}
      </View>

      <View style={styles.content}>
        {isInitialLoading ? (
          <View style={{ paddingHorizontal: theme.spacing.screenPadding }}>
            <AdminBlogsSkeleton count={5} />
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
            ref={listRef}
            data={articles}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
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
          />
        )}
      </View>

      {!isInitialLoading && !isErrorState && (articles.length > 0 || page > 1) ? (
        <Pagination
          page={page}
          pageSize={pageSize}
          totalPages={totalPages}
          totalItems={totalCount}
          hasNextPage={hasNextPage}
          hasPreviousPage={hasPreviousPage}
          isLoading={isFetchingPage}
          onPageChange={handlers.onPageChange}
        />
      ) : null}

      <ConfirmationDialog
        visible={blogToDelete !== null}
        tone="danger"
        title={t('admin.blogs.deleteTitle')}
        description={t('admin.blogs.deleteMessage', { title: blogToDelete?.title ?? '' })}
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
  controlsContainer: {
    width: '100%',
  },
  chipsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    width: '100%',
  },
});
