import { FlashList, type ListRenderItemInfo } from '@shopify/flash-list';
import { MessageSquare, Search } from 'lucide-react-native';
import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { ConfirmationDialog } from '@/components/feedback/ConfirmationDialog';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { InlineBanner } from '@/components/feedback/InlineBanner';
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator';
import { AppBadge } from '@/components/ui/AppBadge';
import { FilterChip } from '@/components/ui/FilterChip';
import { DEFAULT_END_REACHED_THRESHOLD } from '@/constants/pagination';
import { AdminHeader, AdminSelectField } from '@/features/admin/shared';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { useAdminReviewsScreen } from '../hooks';
import type { ReviewDto } from '../types';
import { AdminReviewDetailSheet } from './AdminReviewDetailSheet';
import { AdminReviewRow } from './AdminReviewRow';
import { AdminReviewsSkeleton } from './AdminReviewsSkeleton';

export function AdminReviewsScreen() {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();
  const { t } = useTranslation();
  const {
    reviews,
    totalCount,
    selectedProductId,
    selectedProductLabel,
    productOptions,
    isProductsLoading,
    isFiltered,
    isInitialLoading,
    isErrorState,
    isRefreshing,
    isFetchingNextPage,
    error,
    selectedReviewId,
    reviewToDelete,
    isDeleting,
    isOwnReview,
    getAuthorName,
    getProductLabel,
    getProductTitle,
    formatDate,
    handlers,
  } = useAdminReviewsScreen();

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<ReviewDto>) => (
      <View style={{ paddingBottom: theme.spacing.sm }}>
        <AdminReviewRow
          review={item}
          authorName={getAuthorName(item)}
          productLabel={getProductLabel(item.product)}
          formattedDate={formatDate(item.createdAt)}
          isOwnReview={isOwnReview(item)}
          onViewDetails={handlers.onOpenDetails}
          onDelete={handlers.onRequestDelete}
          disabled={isDeleting}
        />
      </View>
    ),
    [
      formatDate,
      getAuthorName,
      getProductLabel,
      handlers.onOpenDetails,
      handlers.onRequestDelete,
      isDeleting,
      isOwnReview,
      theme.spacing.sm,
    ],
  );

  const keyExtractor = useCallback((item: ReviewDto) => item._id, []);

  const renderEmpty = useCallback(() => {
    if (isFiltered) {
      return (
        <EmptyState
          icon={Search}
          title={t('admin.reviews.noResultsTitle')}
          description={t('admin.reviews.noResultsSubtitle')}
          actionLabel={t('admin.common.clearFilters')}
          onAction={handlers.onClearProductFilter}
        />
      );
    }

    return (
      <EmptyState
        icon={MessageSquare}
        tone="brand"
        title={t('admin.reviews.emptyTitle')}
        description={t('admin.reviews.emptySubtitle')}
      />
    );
  }, [handlers.onClearProductFilter, isFiltered, t]);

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

  const countBadge =
    totalCount !== undefined ? (
      <AppBadge
        label={t('admin.common.totalCount', { count: totalCount })}
        tone="neutral"
        size="sm"
      />
    ) : undefined;

  return (
    <ScreenContainer
      scroll={false}
      padded={false}
      backgroundVariant="primary"
      edges={['bottom', 'left', 'right']}
    >
      <AdminHeader
        variant="subpage"
        title={t('admin.reviews.title')}
        onBackPress={handlers.onBack}
        rightSlot={countBadge}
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
        <InlineBanner tone="info" message={t('admin.reviews.ownerOnlyBanner')} />

        <View style={{ gap: theme.spacing.xs }}>
          <AdminSelectField
            label={t('admin.reviews.filters.productLabel')}
            placeholder={t('admin.reviews.filters.productPlaceholder')}
            value={selectedProductId}
            options={productOptions}
            loading={isProductsLoading}
            onChange={handlers.onSelectProduct}
          />
          {isFiltered ? (
            <View style={[styles.chipRow, { flexDirection: rowDirection }]}>
              <FilterChip
                label={selectedProductLabel}
                selected
                onRemove={handlers.onClearProductFilter}
                removeAccessibilityLabel={t('admin.reviews.filters.clearFilter')}
              />
            </View>
          ) : null}
        </View>
      </View>

      <View style={styles.content}>
        {isInitialLoading ? (
          <View style={{ paddingHorizontal: theme.spacing.screenPadding }}>
            <AdminReviewsSkeleton count={5} />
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
            data={reviews}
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

      <AdminReviewDetailSheet
        reviewId={selectedReviewId}
        onClose={handlers.onCloseDetails}
        isOwnReview={isOwnReview}
        getAuthorName={getAuthorName}
        getProductLabel={getProductLabel}
        getProductTitle={getProductTitle}
        formatDate={formatDate}
        onDelete={handlers.onRequestDelete}
        isDeleting={isDeleting}
      />

      <ConfirmationDialog
        visible={reviewToDelete !== null}
        tone="danger"
        title={t('admin.reviews.deleteTitle')}
        description={t('admin.reviews.deleteMessage')}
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
  controls: {
    width: '100%',
  },
  chipRow: {
    alignItems: 'center',
    flexWrap: 'wrap',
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
