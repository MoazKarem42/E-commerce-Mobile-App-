import { Package, PackageX } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { OrderSummaryCard } from '@/components/commerce/OrderSummaryCard';
import { PriceDisplay } from '@/components/commerce/PriceDisplay';
import { AppImage } from '@/components/common/AppImage';
import { ConfirmationDialog } from '@/components/feedback/ConfirmationDialog';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { InlineBanner } from '@/components/feedback/InlineBanner';
import { ListGroup } from '@/components/layout/ListGroup';
import { ListRow } from '@/components/layout/ListRow';
import { StickyActionBar } from '@/components/layout/StickyActionBar';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppDivider } from '@/components/ui/AppDivider';
import { AppText } from '@/components/ui/AppText';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { AdminHeader } from '@/features/admin/shared';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { useAdminOrderDetailScreen } from '../hooks';
import { AdminOrderDetailSkeleton } from './AdminOrderDetailSkeleton';

function renderLtrValue(value: string) {
  return (
    <AppText
      variant="bodySmall"
      color="textPrimary"
      weight="medium"
      tabularNums
      numberOfLines={1}
      ellipsizeMode="middle"
      style={[styles.ltrText, styles.trailingValue]}
    >
      {value}
    </AppText>
  );
}

export function AdminOrderDetailScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  const {
    order,
    headerTitle,
    statusLabel,
    statusTone,
    paymentStatusLabel,
    paymentStatusTone,
    paymentMethodLabel,
    createdAtLabel,
    paidAtLabel,
    deliveredAtLabel,
    cancelledAtLabel,
    customer,
    items,
    itemsCount,
    summaryRows,
    formattedTotal,
    canDeliver,
    canCancel,
    showCodHint,
    isInitialLoading,
    isRefreshing,
    isErrorState,
    isNotFound,
    errorMessage,
    isDeliverDialogOpen,
    isCancelDialogOpen,
    isDelivering,
    isCancelling,
    deliverDialogDescription,
    handlers,
  } = useAdminOrderDetailScreen();

  const stickyFooter =
    order && !isInitialLoading && !isNotFound && !isErrorState && canDeliver ? (
      <StickyActionBar>
        <AppButton
          label={
            isDelivering
              ? t('admin.orders.actions.markingDelivered')
              : t('admin.orders.actions.markDelivered')
          }
          variant="primary"
          size="lg"
          fullWidth
          loading={isDelivering}
          disabled={isCancelling}
          onPress={handlers.onOpenDeliverDialog}
        />
      </StickyActionBar>
    ) : undefined;

  return (
    <ScreenContainer
      scroll={false}
      padded={false}
      backgroundVariant="primary"
      edges={['left', 'right']}
      stickyFooter={stickyFooter}
    >
      <AdminHeader
        variant="subpage"
        title={headerTitle}
        onBackPress={handlers.onBack}
        rightSlot={order ? <StatusBadge label={statusLabel} tone={statusTone} /> : undefined}
      />

      {isInitialLoading ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            padding: theme.spacing.screenPadding,
            paddingBottom: theme.spacing.xxxl + insets.bottom,
          }}
        >
          <AdminOrderDetailSkeleton />
        </ScrollView>
      ) : isNotFound ? (
        <View style={[styles.centeredState, { padding: theme.spacing.screenPadding }]}>
          <EmptyState
            layout="card"
            icon={PackageX}
            title={t('admin.errors.notFound')}
            actionLabel={t('common.back')}
            actionVariant="primary"
            onAction={handlers.onBack}
          />
        </View>
      ) : isErrorState || !order ? (
        <View style={{ padding: theme.spacing.screenPadding }}>
          <ErrorState
            title={t('admin.errors.loadFailed')}
            description={errorMessage}
            retryLabel={t('admin.common.retry')}
            onRetry={handlers.onRetry}
          />
        </View>
      ) : (
        <ScrollView
          style={styles.scroll}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            padding: theme.spacing.screenPadding,
            paddingBottom: theme.spacing.xxxl + insets.bottom,
            gap: theme.spacing.lg,
          }}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handlers.onRefresh}
              tintColor={theme.colors.accentBrand}
              colors={[theme.colors.accentBrand]}
            />
          }
        >
          <ListGroup title={t('admin.orders.detail.statusAndPayment')}>
            <ListRow
              variant="keyValue"
              title={t('admin.orders.detail.orderStatus')}
              trailing={<StatusBadge label={statusLabel} tone={statusTone} />}
            />
            <ListRow
              variant="keyValue"
              title={t('admin.orders.detail.paymentStatus')}
              trailing={<StatusBadge label={paymentStatusLabel} tone={paymentStatusTone} />}
            />
            <ListRow
              variant="keyValue"
              title={t('admin.orders.detail.paymentMethod')}
              value={paymentMethodLabel}
            />
            <ListRow
              variant="keyValue"
              title={t('admin.orders.detail.createdAt')}
              value={createdAtLabel}
            />
            {paidAtLabel ? (
              <ListRow
                variant="keyValue"
                title={t('admin.orders.detail.paidAt')}
                value={paidAtLabel}
              />
            ) : null}
            {deliveredAtLabel ? (
              <ListRow
                variant="keyValue"
                title={t('admin.orders.detail.deliveredAt')}
                value={deliveredAtLabel}
              />
            ) : null}
            {cancelledAtLabel ? (
              <ListRow
                variant="keyValue"
                title={t('admin.orders.detail.cancelledAt')}
                value={cancelledAtLabel}
              />
            ) : null}
          </ListGroup>

          <ListGroup title={t('admin.orders.detail.customerAndShipping')}>
            <ListRow
              variant="keyValue"
              title={t('admin.orders.detail.customerName')}
              value={customer.name ?? t('admin.orders.noCustomer')}
            />
            {customer.email ? (
              <ListRow
                variant="keyValue"
                title={t('admin.orders.detail.customerEmail')}
                trailing={renderLtrValue(customer.email)}
              />
            ) : customer.id ? (
              <ListRow
                variant="keyValue"
                title={t('admin.orders.detail.customerId')}
                trailing={renderLtrValue(customer.id)}
              />
            ) : null}
            {order.shippingAddress?.phone ? (
              <ListRow
                variant="keyValue"
                title={t('admin.orders.detail.shippingPhone')}
                trailing={renderLtrValue(order.shippingAddress.phone)}
              />
            ) : null}
            {order.shippingAddress?.city ? (
              <ListRow
                variant="keyValue"
                title={t('admin.orders.detail.shippingCity')}
                value={order.shippingAddress.city}
              />
            ) : null}
            {order.shippingAddress?.postalCode ? (
              <ListRow
                variant="keyValue"
                title={t('admin.orders.detail.shippingPostalCode')}
                trailing={renderLtrValue(order.shippingAddress.postalCode)}
              />
            ) : null}
            {order.shippingAddress?.details ? (
              <ListRow
                variant="keyValue"
                title={t('admin.orders.detail.shippingDetails')}
                subtitle={order.shippingAddress.details}
              />
            ) : null}
          </ListGroup>

          <AppCard padding="lg" style={{ gap: theme.spacing.md }}>
            <AppText variant="subheading" color="textPrimary">
              {t('admin.orders.detail.itemsTitle', { count: itemsCount })}
            </AppText>

            <View style={{ gap: theme.spacing.md }}>
              {items.map((item, index) => (
                <React.Fragment key={item.id}>
                  <View style={[styles.itemRow, { gap: theme.spacing.md }]}>
                    <AppImage
                      source={item.imageCover ? { uri: item.imageCover } : undefined}
                      radius="sm"
                      fallbackIcon={Package}
                      style={{
                        width: theme.sizing.thumbnailSize.sm,
                        height: theme.sizing.thumbnailSize.sm,
                        borderColor: theme.colors.border,
                        borderWidth: theme.sizing.borderWidth,
                      }}
                    />

                    <View style={[styles.itemInfo, { gap: theme.spacing.xxs }]}>
                      <AppText variant="body" color="textPrimary" numberOfLines={2}>
                        {item.title}
                      </AppText>
                      <View style={[styles.itemMetaRow, { gap: theme.spacing.xs }]}>
                        <AppText variant="caption" color="textSecondary" tabularNums>
                          {t('admin.orders.detail.itemQty', { count: item.count })}
                        </AppText>
                        {item.color ? (
                          <AppText variant="caption" color="textMuted" numberOfLines={1}>
                            {t('admin.orders.detail.itemColor', { color: item.color })}
                          </AppText>
                        ) : null}
                      </View>
                    </View>

                    <PriceDisplay amount={item.price} size="sm" compact />
                  </View>
                  {index < items.length - 1 ? <AppDivider /> : null}
                </React.Fragment>
              ))}
            </View>
          </AppCard>

          <OrderSummaryCard
            title={t('admin.orders.detail.priceBreakdown')}
            rows={summaryRows}
            totalLabel={t('admin.orders.detail.total')}
            totalValue={formattedTotal}
          />

          {order.isCancelled ? (
            <InlineBanner tone="danger" message={t('admin.orders.detail.cancelledNotice')} />
          ) : order.isDelivered ? (
            <InlineBanner tone="success" message={t('admin.orders.detail.deliveredNotice')} />
          ) : null}

          {showCodHint ? (
            <InlineBanner tone="info" message={t('admin.orders.detail.codAutoPaidHint')} />
          ) : null}

          {canCancel ? (
            <AppCard
              padding="lg"
              style={{
                gap: theme.spacing.md,
                borderColor: theme.colors.errorBorder,
              }}
            >
              <AppText variant="subheading" color="textPrimary">
                {t('admin.orders.detail.actionsSection')}
              </AppText>
              <AppButton
                label={
                  isCancelling
                    ? t('admin.orders.actions.cancellingOrder')
                    : t('admin.orders.actions.cancelOrder')
                }
                variant="destructive"
                size="lg"
                fullWidth
                loading={isCancelling}
                disabled={isDelivering}
                onPress={handlers.onOpenCancelDialog}
              />
            </AppCard>
          ) : null}
        </ScrollView>
      )}

      <ConfirmationDialog
        visible={isDeliverDialogOpen}
        tone="default"
        title={t('admin.orders.confirm.deliverTitle')}
        description={deliverDialogDescription}
        confirmLabel={t('admin.orders.confirm.deliverConfirm')}
        cancelLabel={t('admin.common.cancel')}
        loading={isDelivering}
        onConfirm={handlers.onConfirmDeliver}
        onCancel={handlers.onCloseDeliverDialog}
      />

      <ConfirmationDialog
        visible={isCancelDialogOpen}
        tone="danger"
        title={t('admin.orders.confirm.cancelTitle')}
        description={t('admin.orders.confirm.cancelMessage')}
        confirmLabel={t('admin.orders.confirm.cancelConfirm')}
        cancelLabel={t('admin.common.cancel')}
        loading={isCancelling}
        onConfirm={handlers.onConfirmCancel}
        onCancel={handlers.onCloseCancelDialog}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  centeredState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemInfo: {
    flex: 1,
    minWidth: 0,
  },
  itemMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  ltrText: {
    writingDirection: 'ltr',
  },
  trailingValue: {
    flexShrink: 1,
    maxWidth: '65%',
  },
});
