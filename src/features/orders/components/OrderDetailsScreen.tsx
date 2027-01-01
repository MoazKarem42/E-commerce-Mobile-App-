import { PackageX } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { AddressCard } from '@/components/commerce/AddressCard';
import { OrderSummaryCard } from '@/components/commerce/OrderSummaryCard';
import { ConfirmationDialog } from '@/components/feedback/ConfirmationDialog';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { ListRowSkeleton, Skeleton } from '@/components/feedback/Skeleton';
import { ListGroup } from '@/components/layout/ListGroup';
import { ListRow } from '@/components/layout/ListRow';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { AppButton } from '@/components/ui/AppButton';
import { AppDivider } from '@/components/ui/AppDivider';
import { AppSurface } from '@/components/ui/AppSurface';
import { AppText } from '@/components/ui/AppText';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { useOrderDetailsScreen } from '../hooks/useOrderDetailsScreen';
import { OrderItemSnapshot } from './OrderItemSnapshot';
import { OrderStatusBadge } from './OrderStatusBadge';

export function OrderDetailsScreen() {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();
  const { t } = useTranslation();

  const {
    order,
    status,
    canCancel,
    orderNumberTitle,
    placedOnLabel,
    deliveredOnLabel,
    cancelledOnLabel,
    paymentMethodLabel,
    paymentStatusLabel,
    paymentStatusTone,
    items,
    itemsCountLabel,
    shippingAddressLine,
    summaryRows,
    formattedTotal,
    isInitialLoading,
    isNotFound,
    isError,
    error,
    errorMessage,
    isRefreshing,
    isCancelDialogVisible,
    isCancelling,
    handlers,
  } = useOrderDetailsScreen();

  const header = (
    <ScreenHeader
      variant="stack"
      title={orderNumberTitle}
      showBack
      onBackPress={handlers.handleBack}
      rightSlot={order ? <OrderStatusBadge status={status} /> : undefined}
    />
  );

  if (isInitialLoading) {
    return (
      <ScreenContainer scroll={false} padded={false}>
        {header}
        <View
          style={[
            styles.skeletonContent,
            {
              paddingHorizontal: theme.spacing.screenPadding,
              paddingTop: theme.spacing.lg,
              gap: theme.spacing.lg,
            },
          ]}
        >
          <View
            style={[
              styles.skeletonCard,
              {
                backgroundColor: theme.colors.surfaceCard,
                borderColor: theme.colors.border,
                borderWidth: theme.sizing.borderWidth,
                borderRadius: theme.radius.card,
                padding: theme.spacing.cardPadding,
                gap: theme.spacing.md,
              },
            ]}
          >
            <Skeleton width="55%" height={16} radius="xs" />
            <Skeleton width="75%" height={14} radius="xs" />
            <Skeleton width="45%" height={14} radius="xs" />
          </View>

          <View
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
            <ListRowSkeleton showAvatar showTrailing />
          </View>

          <View
            style={[
              styles.skeletonCard,
              {
                backgroundColor: theme.colors.surfaceCard,
                borderColor: theme.colors.border,
                borderWidth: theme.sizing.borderWidth,
                borderRadius: theme.radius.card,
                padding: theme.spacing.cardPadding,
                gap: theme.spacing.sm,
              },
            ]}
          >
            <Skeleton width="40%" height={16} radius="xs" />
            <Skeleton width="100%" height={14} radius="xs" />
            <Skeleton width="80%" height={14} radius="xs" />
          </View>
        </View>
      </ScreenContainer>
    );
  }

  if (isNotFound) {
    return (
      <ScreenContainer scroll={false} padded={false}>
        {header}
        <View style={[styles.centeredState, { paddingHorizontal: theme.spacing.screenPadding }]}>
          <EmptyState
            icon={PackageX}
            title={t('orders.notFound')}
            actionLabel={t('orders.backToOrders')}
            actionVariant="primary"
            onAction={handlers.handleBackToOrders}
          />
        </View>
      </ScreenContainer>
    );
  }

  if (isError || !order) {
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

  return (
    <ScreenContainer scroll={false} padded={false} edges={['top', 'bottom', 'left', 'right']}>
      {header}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          {
            paddingHorizontal: theme.spacing.screenPadding,
            paddingTop: theme.spacing.lg,
            paddingBottom: theme.spacing.xxxl,
            gap: theme.spacing.lg,
          },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void handlers.handleRefresh()}
            tintColor={theme.colors.accent}
          />
        }
      >
        <ListGroup>
          <ListRow variant="keyValue" title={placedOnLabel} />
          {deliveredOnLabel ? <ListRow variant="keyValue" title={deliveredOnLabel} /> : null}
          {cancelledOnLabel ? <ListRow variant="keyValue" title={cancelledOnLabel} /> : null}
          <ListRow
            variant="keyValue"
            title={t('checkout.paymentMethod')}
            value={paymentMethodLabel}
          />
          <ListRow
            variant="keyValue"
            title={t('checkout.status')}
            trailing={<StatusBadge label={paymentStatusLabel} tone={paymentStatusTone} />}
          />
        </ListGroup>

        <AppSurface variant="card" radius="card" padding="lg" style={{ gap: theme.spacing.md }}>
          <View
            style={[styles.itemsHeader, { flexDirection: rowDirection, gap: theme.spacing.sm }]}
          >
            <AppText variant="subheading" color="textPrimary">
              {t('orders.itemsTitle')}
            </AppText>
            <AppText variant="caption" color="textSecondary" tabularNums>
              {itemsCountLabel}
            </AppText>
          </View>

          <View style={{ gap: theme.spacing.md }}>
            {items.map((item, index) => (
              <React.Fragment key={item.id}>
                <OrderItemSnapshot
                  title={item.title}
                  meta={item.meta}
                  imageSource={item.imageSource}
                  price={item.price}
                />
                {index < items.length - 1 ? <AppDivider /> : null}
              </React.Fragment>
            ))}
          </View>
        </AppSurface>

        <AddressCard
          mode="snapshot"
          eyebrow={t('orders.shippingAddress')}
          label={order.shippingAddress.city}
          phone={order.shippingAddress.phone}
          addressLine={shippingAddressLine}
        />

        <OrderSummaryCard
          title={t('orders.priceBreakdown')}
          rows={summaryRows}
          totalLabel={t('orders.total')}
          totalValue={formattedTotal}
        />

        {canCancel ? (
          <AppButton
            label={t('orders.cancelOrder')}
            variant="destructive"
            size="lg"
            fullWidth
            onPress={handlers.handleOpenCancel}
          />
        ) : null}
      </ScrollView>

      <ConfirmationDialog
        visible={isCancelDialogVisible}
        tone="danger"
        title={t('orders.cancelDialogTitle')}
        description={t('orders.cancelDialogDescription')}
        confirmLabel={t('orders.cancelConfirm')}
        cancelLabel={t('orders.keepOrder')}
        loading={isCancelling}
        onConfirm={() => void handlers.handleConfirmCancel()}
        onCancel={handlers.handleCloseCancel}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
  },
  skeletonContent: {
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
  itemsHeader: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
