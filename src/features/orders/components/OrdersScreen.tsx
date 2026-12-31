import { Package } from 'lucide-react-native';
import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, type ListRenderItem, RefreshControl, StyleSheet, View } from 'react-native';

import { OrderCard } from '@/components/commerce/OrderCard';
import { ConfirmationDialog } from '@/components/feedback/ConfirmationDialog';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator';
import { ListRowSkeleton } from '@/components/feedback/Skeleton';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { AppText } from '@/components/ui/AppText';
import { DEFAULT_END_REACHED_THRESHOLD } from '@/constants/pagination';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { type OrderCardViewModel, useOrdersScreen } from '../hooks/useOrdersScreen';

const SKELETON_ROWS = [0, 1, 2, 3];

export function OrdersScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const {
    orderCards,
    totalCount,
    isInitialLoading,
    isError,
    isEmpty,
    error,
    errorMessage,
    isRefreshing,
    hasNextPage,
    isFetchingNextPage,
    isCancelDialogVisible,
    isCancelling,
    handlers,
  } = useOrdersScreen();

  const keyExtractor = useCallback((item: OrderCardViewModel) => item.id, []);

  const renderItem = useCallback<ListRenderItem<OrderCardViewModel>>(
    ({ item }) => (
      <OrderCard
        orderNumber={item.orderNumber}
        date={item.date}
        paymentLabel={item.paymentLabel}
        statusLabel={item.statusLabel}
        statusTone={item.statusTone}
        paymentStatusLabel={item.paymentStatusLabel}
        paymentStatusTone={item.paymentStatusTone}
        itemTitle={item.itemTitle}
        itemMeta={item.itemMeta}
        itemImageSource={item.itemImageSource}
        extraItemsCount={item.extraItemsCount}
        extraItemsLabel={item.extraItemsLabel}
        total={item.total}
        totalLabel={t('orders.totalWithShipping')}
        canCancel={item.canCancel}
        cancelLabel={t('orders.cancelOrder')}
        onPress={() => handlers.handleOrderPress(item.id)}
        onCancel={() => handlers.handleOpenCancel(item.id)}
      />
    ),
    [handlers, t],
  );

  const renderFooter = useCallback(() => {
    if (isFetchingNextPage) {
      return (
        <View style={[styles.footer, { paddingVertical: theme.spacing.lg }]}>
          <LoadingIndicator size="sm" label={t('orders.loadingMore')} />
        </View>
      );
    }

    if (!hasNextPage && orderCards.length > 0) {
      return (
        <View style={[styles.footer, { paddingVertical: theme.spacing.lg }]}>
          <AppText variant="caption" color="textMuted" align="center">
            {t('orders.endOfList')}
          </AppText>
        </View>
      );
    }

    return null;
  }, [hasNextPage, isFetchingNextPage, orderCards.length, t, theme.spacing.lg]);

  const handleRefresh = useCallback(() => {
    void handlers.handleRefresh();
  }, [handlers]);

  const handleConfirmCancel = useCallback(() => {
    void handlers.handleConfirmCancel();
  }, [handlers]);

  const header = (
    <ScreenHeader
      variant="stack"
      title={t('orders.title')}
      showBack
      onBackPress={handlers.handleBack}
      rightSlot={
        totalCount > 0 ? (
          <AppText variant="caption" color="textSecondary" tabularNums numberOfLines={1}>
            {t('orders.count', { count: totalCount })}
          </AppText>
        ) : undefined
      }
    />
  );

  if (isInitialLoading) {
    return (
      <ScreenContainer scroll={false} padded={false}>
        {header}
        <View
          style={[
            styles.skeletonList,
            {
              paddingHorizontal: theme.spacing.screenPadding,
              paddingTop: theme.spacing.lg,
              gap: theme.spacing.listGap,
            },
          ]}
        >
          {SKELETON_ROWS.map((index) => (
            <View
              key={index}
              style={[
                styles.skeletonCard,
                {
                  backgroundColor: theme.colors.surfaceCard,
                  borderColor: theme.colors.border,
                  borderWidth: theme.sizing.borderWidth,
                  borderRadius: theme.radius.card,
                },
              ]}
            >
              <ListRowSkeleton showAvatar showTrailing />
            </View>
          ))}
        </View>
      </ScreenContainer>
    );
  }

  if (isError) {
    return (
      <ScreenContainer scroll={false} padded={false}>
        {header}
        <View
          style={[
            styles.stateContainer,
            {
              paddingHorizontal: theme.spacing.screenPadding,
              paddingTop: theme.spacing.xl,
            },
          ]}
        >
          <ErrorState
            error={error}
            title={t('orders.errorTitle')}
            description={errorMessage}
            retryLabel={t('orders.retry')}
            onRetry={handlers.handleRetry}
          />
        </View>
      </ScreenContainer>
    );
  }

  if (isEmpty) {
    return (
      <ScreenContainer scroll={false} padded={false}>
        {header}
        <View style={[styles.centeredState, { paddingHorizontal: theme.spacing.screenPadding }]}>
          <EmptyState
            icon={Package}
            title={t('orders.emptyTitle')}
            description={t('orders.emptyDescription')}
            actionLabel={t('orders.emptyCta')}
            actionVariant="primary"
            onAction={handlers.handleStartShopping}
          />
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scroll={false} padded={false}>
      {header}
      <FlatList
        data={orderCards}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.listContent,
          {
            paddingHorizontal: theme.spacing.screenPadding,
            paddingTop: theme.spacing.lg,
            paddingBottom: theme.spacing.xxxl,
            gap: theme.spacing.listGap,
          },
        ]}
        showsVerticalScrollIndicator={false}
        onEndReachedThreshold={DEFAULT_END_REACHED_THRESHOLD}
        onEndReached={handlers.handleLoadMore}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={theme.colors.accent}
          />
        }
        ListFooterComponent={renderFooter}
      />

      <ConfirmationDialog
        visible={isCancelDialogVisible}
        tone="danger"
        title={t('orders.cancelDialogTitle')}
        description={t('orders.cancelDialogDescription')}
        confirmLabel={t('orders.cancelConfirm')}
        cancelLabel={t('orders.keepOrder')}
        loading={isCancelling}
        onConfirm={handleConfirmCancel}
        onCancel={handlers.handleCloseCancel}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  skeletonList: {
    flex: 1,
  },
  skeletonCard: {
    width: '100%',
  },
  stateContainer: {
    flex: 1,
  },
  centeredState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    flexGrow: 1,
  },
  footer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
