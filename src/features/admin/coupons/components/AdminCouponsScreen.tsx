import { FlashList, type ListRenderItemInfo } from '@shopify/flash-list';
import { Search, TicketPercent } from 'lucide-react-native';
import React, { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { ConfirmationDialog } from '@/components/feedback/ConfirmationDialog';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator';
import { SearchInput } from '@/components/forms/SearchInput';
import { SegmentedControl, type SegmentedOption } from '@/components/forms/SegmentedControl';
import { DEFAULT_END_REACHED_THRESHOLD } from '@/constants/pagination';
import { AdminHeader } from '@/features/admin/shared';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { useAdminCouponsScreen } from '../hooks';
import type { AdminCouponStatusFilter, CouponDto } from '../types';
import { AdminCouponRow } from './AdminCouponRow';
import { AdminCouponsSkeleton } from './AdminCouponsSkeleton';

export function AdminCouponsScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const {
    coupons,
    allLoadedCount,
    searchQuery,
    statusFilter,
    isFiltered,
    isInitialLoading,
    isErrorState,
    isRefreshing,
    isSearchUpdating,
    isFetchingNextPage,
    hasNextPage,
    error,
    couponToDelete,
    isDeleting,
    language,
    handlers,
  } = useAdminCouponsScreen();

  const statusOptions = useMemo<readonly SegmentedOption<AdminCouponStatusFilter>[]>(
    () => [
      { value: 'all', label: t('admin.coupons.tabs.all') },
      { value: 'active', label: t('admin.coupons.tabs.active') },
      { value: 'expired', label: t('admin.coupons.tabs.expired') },
    ],
    [t],
  );

  // GET /coupons omits pagination totals, so only display a count once all pages are loaded.
  const headerTitle =
    !isInitialLoading && !isErrorState && !hasNextPage && !isFiltered
      ? t('admin.coupons.titleWithCount', { count: allLoadedCount })
      : t('admin.coupons.title');

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<CouponDto>) => (
      <View style={{ paddingBottom: theme.spacing.sm }}>
        <AdminCouponRow
          coupon={item}
          language={language}
          onEdit={handlers.onEditCoupon}
          onDelete={handlers.onRequestDelete}
          disabled={isDeleting}
        />
      </View>
    ),
    [handlers.onEditCoupon, handlers.onRequestDelete, isDeleting, language, theme.spacing.sm],
  );

  const keyExtractor = useCallback((item: CouponDto) => item._id, []);

  const renderEmpty = useCallback(() => {
    if (isFiltered) {
      return (
        <EmptyState
          icon={Search}
          title={t('admin.coupons.noResultsTitle')}
          description={t('admin.coupons.noResultsSubtitle')}
          actionLabel={t('admin.common.clearFilters')}
          onAction={handlers.onResetFilters}
        />
      );
    }

    return (
      <EmptyState
        icon={TicketPercent}
        tone="brand"
        title={t('admin.coupons.emptyTitle')}
        description={t('admin.coupons.emptySubtitle')}
        actionLabel={t('admin.coupons.createTitle')}
        actionVariant="primary"
        onAction={handlers.onAddCoupon}
      />
    );
  }, [handlers.onAddCoupon, handlers.onResetFilters, isFiltered, t]);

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
      edges={['bottom', 'left', 'right']}
    >
      <AdminHeader
        variant="subpage"
        eyebrow={t('admin.nav.managementEyebrow')}
        title={headerTitle}
        onBackPress={handlers.onBack}
        addLabel={t('admin.common.add')}
        onAddPress={handlers.onAddCoupon}
      />

      <View
        style={[
          styles.controlsContainer,
          {
            paddingHorizontal: theme.spacing.screenPadding,
            paddingTop: theme.spacing.md,
            paddingBottom: theme.spacing.md,
            gap: theme.spacing.sm,
          },
        ]}
      >
        <SearchInput
          value={searchQuery}
          onChangeText={handlers.onSearchChange}
          onClear={handlers.onClearSearch}
          placeholder={t('admin.coupons.searchPlaceholder')}
          clearAccessibilityLabel={t('components.clearSearch')}
          loading={isSearchUpdating}
        />

        <SegmentedControl
          options={statusOptions}
          value={statusFilter}
          onChange={handlers.onStatusFilterChange}
        />
      </View>

      <View style={styles.content}>
        {isInitialLoading ? (
          <View style={{ paddingHorizontal: theme.spacing.screenPadding }}>
            <AdminCouponsSkeleton count={5} />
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
            data={coupons}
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

      <ConfirmationDialog
        visible={couponToDelete !== null}
        tone="danger"
        title={t('admin.coupons.deleteTitle')}
        description={t('admin.coupons.deleteMessage')}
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
