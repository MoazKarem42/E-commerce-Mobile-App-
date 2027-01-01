import { ShoppingBag } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { PriceDisplay } from '@/components/commerce/PriceDisplay';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Skeleton } from '@/components/feedback/Skeleton';
import { SectionHeader } from '@/components/layout/SectionHeader';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { StatusBadge, type BadgeTone } from '@/components/ui/StatusBadge';
import { useAppTheme } from '@/hooks/useAppTheme';
import { isolateLTR } from '@/utils/format';

import type { AdminOrderStatus, AdminRecentOrderViewModel } from '../types';

export interface DashboardRecentOrdersProps {
  orders: readonly AdminRecentOrderViewModel[];
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
  onOrderPress?: (orderId: string) => void;
  onViewAll?: () => void;
}

const ORDER_STATUS_TONE: Record<AdminOrderStatus, BadgeTone> = {
  pending: 'warning',
  delivered: 'success',
  cancelled: 'error',
};

type OrderStatusLabelKey =
  | 'admin.dashboard.recentOrders.pending'
  | 'admin.dashboard.recentOrders.delivered'
  | 'admin.dashboard.recentOrders.cancelled';

const ORDER_STATUS_LABEL_KEY: Record<AdminOrderStatus, OrderStatusLabelKey> = {
  pending: 'admin.dashboard.recentOrders.pending',
  delivered: 'admin.dashboard.recentOrders.delivered',
  cancelled: 'admin.dashboard.recentOrders.cancelled',
};

export function DashboardRecentOrders({
  orders,
  isLoading,
  isError,
  error,
  onRetry,
  onOrderPress,
  onViewAll,
}: DashboardRecentOrdersProps) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const renderSkeletons = () => (
    <View style={{ gap: theme.spacing.md }}>
      {[0, 1, 2].map((index) => (
        <AppCard key={index} padding="cardPadding" style={{ gap: theme.spacing.sm }}>
          <View style={styles.spaceBetweenRow}>
            <Skeleton width="42%" height={18} radius="xs" />
            <Skeleton width="28%" height={18} radius="xs" />
          </View>
          <Skeleton width="62%" height={14} radius="xs" />
          <View style={styles.spaceBetweenRow}>
            <View style={[styles.badgeRow, { gap: theme.spacing.xs }]}>
              <Skeleton width={68} height={24} radius="pill" />
              <Skeleton width={56} height={24} radius="pill" />
            </View>
            <Skeleton width="18%" height={14} radius="xs" />
          </View>
        </AppCard>
      ))}
    </View>
  );

  const renderContent = () => {
    if (isLoading) {
      return renderSkeletons();
    }

    if (isError && orders.length === 0) {
      return <ErrorState error={error} onRetry={onRetry} compact />;
    }

    if (orders.length === 0) {
      return (
        <EmptyState
          layout="card"
          compact
          icon={ShoppingBag}
          title={t('admin.dashboard.recentOrders.emptyTitle')}
          subtitle={t('admin.dashboard.recentOrders.emptySubtitle')}
        />
      );
    }

    return (
      <View style={{ gap: theme.spacing.md }}>
        {orders.map((order) => (
          <AppCard
            key={order.id}
            padding="cardPadding"
            style={{ gap: theme.spacing.sm }}
            onPress={onOrderPress ? () => onOrderPress(order.id) : undefined}
          >
            <View style={[styles.spaceBetweenRow, { gap: theme.spacing.sm }]}>
              <AppText variant="title" color="textPrimary" tabularNums numberOfLines={1}>
                {isolateLTR(t('admin.dashboard.recentOrders.orderPrefix', { id: order.shortId }))}
              </AppText>
              <PriceDisplay amount={order.totalOrderPrice} size="sm" compact />
            </View>

            <View style={[styles.spaceBetweenRow, { gap: theme.spacing.sm }]}>
              <AppText
                variant="bodySmall"
                color="textSecondary"
                numberOfLines={1}
                style={styles.customerText}
              >
                {order.customerLabel || order.formattedDate}
              </AppText>
              {order.customerLabel ? (
                <AppText variant="caption" color="textMuted" tabularNums numberOfLines={1}>
                  {order.formattedDate}
                </AppText>
              ) : null}
            </View>

            <View style={[styles.spaceBetweenRow, { gap: theme.spacing.sm }]}>
              <View style={[styles.badgeRow, { gap: theme.spacing.xs }]}>
                <StatusBadge
                  label={t(ORDER_STATUS_LABEL_KEY[order.status])}
                  tone={ORDER_STATUS_TONE[order.status]}
                />
                <StatusBadge
                  label={
                    order.isPaid
                      ? t('admin.dashboard.recentOrders.paid')
                      : t('admin.dashboard.recentOrders.unpaid')
                  }
                  tone={
                    order.isPaid ? 'success' : order.status === 'cancelled' ? 'neutral' : 'warning'
                  }
                />
              </View>
              <AppText variant="bodySmall" color="textMuted" tabularNums numberOfLines={1}>
                {t('admin.dashboard.recentOrders.itemsSummary', { count: order.itemsCount })}
              </AppText>
            </View>
          </AppCard>
        ))}
      </View>
    );
  };

  return (
    <View style={{ gap: theme.spacing.md }}>
      <SectionHeader
        title={t('admin.dashboard.recentOrders.title')}
        size="md"
        actionLabel={onViewAll ? t('admin.dashboard.recentOrders.viewAll') : undefined}
        onActionPress={onViewAll}
      />
      {renderContent()}
    </View>
  );
}

const styles = StyleSheet.create({
  spaceBetweenRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  customerText: {
    flex: 1,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    flex: 1,
  },
});
