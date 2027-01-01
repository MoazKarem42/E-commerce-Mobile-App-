import { FlashList } from '@shopify/flash-list';
import { ShoppingBag, SlidersHorizontal } from 'lucide-react-native';
import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator';
import { AppBadge } from '@/components/ui/AppBadge';
import { FilterChip } from '@/components/ui/FilterChip';
import { IconButton } from '@/components/ui/IconButton';
import { DEFAULT_END_REACHED_THRESHOLD } from '@/constants/pagination';
import { AdminBottomNav, AdminHeader } from '@/features/admin/shared';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

import { ADMIN_ORDER_STATUS_FILTER_LABEL_KEY, ADMIN_ORDER_STATUS_FILTERS } from '../constants';
import { useAdminOrdersScreen } from '../hooks';
import type { AdminOrderRowViewModel } from '../types';
import { AdminOrderRow } from './AdminOrderRow';
import { AdminOrdersFilterSheet } from './AdminOrdersFilterSheet';
import { AdminOrdersSkeleton } from './AdminOrdersSkeleton';

export function AdminOrdersScreen() {
  const { theme } = useAppTheme();
  const { direction } = useDirection();
  const { t } = useTranslation();

  const {
    statusFilter,
    paymentFilter,
    activeSheetFilterCount,
    hasActiveFilters,
    isFilterSheetOpen,
    items,
    totalCount,
    isInitialLoading,
    isRefreshing,
    isFetchingNextPage,
    isErrorState,
    errorMessage,
    handlers,
  } = useAdminOrdersScreen();

  const keyExtractor = useCallback((item: AdminOrderRowViewModel) => item.id, []);

  const renderItem = useCallback(
    ({ item }: { item: AdminOrderRowViewModel }) => (
      <View style={{ paddingBottom: theme.spacing.listGap }}>
        <AdminOrderRow order={item} onPressDetails={handlers.onOpenOrderDetail} />
      </View>
    ),
    [handlers.onOpenOrderDetail, theme.spacing.listGap],
  );

  const renderFooter = useCallback(() => {
    if (!isFetchingNextPage) {
      return null;
    }
    return (
      <View style={{ paddingVertical: theme.spacing.lg }}>
        <LoadingIndicator size="sm" label={t('admin.common.loadingMore')} />
      </View>
    );
  }, [isFetchingNextPage, t, theme.spacing.lg]);

  const renderEmpty = useCallback(() => {
    if (hasActiveFilters) {
      return (
        <EmptyState
          layout="card"
          title={t('admin.orders.noResultsTitle')}
          description={t('admin.orders.noResultsSubtitle')}
          actionLabel={t('admin.common.clearFilters')}
          actionVariant="secondary"
          onAction={handlers.onClearAllFilters}
        />
      );
    }

    return (
      <EmptyState
        layout="card"
        tone="brand"
        icon={ShoppingBag}
        title={t('admin.orders.emptyTitle')}
        description={t('admin.orders.emptySubtitle')}
      />
    );
  }, [handlers.onClearAllFilters, hasActiveFilters, t]);

  return (
    <View
      style={[
        styles.root,
        {
          backgroundColor: theme.colors.backgroundSecondary,
          direction,
        },
      ]}
    >
      <AdminHeader
        variant="tab"
        eyebrow={t('admin.orders.eyebrow')}
        title={t('admin.orders.title')}
        rightSlot={
          totalCount !== undefined ? (
            <AppBadge
              label={t('admin.common.totalCount', { count: totalCount })}
              tone="neutral"
              size="sm"
            />
          ) : undefined
        }
      />

      <View
        style={[
          styles.filterBarRow,
          {
            paddingTop: theme.spacing.md,
            paddingBottom: theme.spacing.md,
            paddingEnd: theme.spacing.screenPadding,
            gap: theme.spacing.sm,
          },
        ]}
      >
        <ScrollView
          horizontal
          style={styles.chipsScroll}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            paddingStart: theme.spacing.screenPadding,
            paddingEnd: theme.spacing.xs,
            gap: theme.spacing.xs,
          }}
        >
          {ADMIN_ORDER_STATUS_FILTERS.map((option) => (
            <FilterChip
              key={option}
              label={t(ADMIN_ORDER_STATUS_FILTER_LABEL_KEY[option] as never)}
              selected={statusFilter === option}
              onPress={() => handlers.onSelectStatus(option)}
            />
          ))}
        </ScrollView>

        <IconButton
          icon={SlidersHorizontal}
          accessibilityLabel={t('admin.common.filters')}
          variant="surface"
          size="md"
          shape="rounded"
          active={activeSheetFilterCount > 0}
          badgeText={activeSheetFilterCount > 0 ? String(activeSheetFilterCount) : undefined}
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
            <AdminOrdersSkeleton />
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
            data={items}
            keyExtractor={keyExtractor}
            renderItem={renderItem}
            ListFooterComponent={renderFooter}
            ListEmptyComponent={renderEmpty}
            onEndReached={handlers.onLoadMore}
            onEndReachedThreshold={DEFAULT_END_REACHED_THRESHOLD}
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

      <AdminBottomNav activeTab="orders" />

      <AdminOrdersFilterSheet
        visible={isFilterSheetOpen}
        appliedPayment={paymentFilter}
        onApply={handlers.onApplyPaymentFilter}
        onReset={handlers.onResetPaymentFilter}
        onClose={handlers.onCloseFilters}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  filterBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chipsScroll: {
    flex: 1,
    minWidth: 0,
  },
  listWrap: {
    flex: 1,
  },
});
