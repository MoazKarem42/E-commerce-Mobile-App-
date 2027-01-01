import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { PriceDisplay } from '@/components/commerce/PriceDisplay';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppDivider } from '@/components/ui/AppDivider';
import { AppText } from '@/components/ui/AppText';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAppTheme } from '@/hooks/useAppTheme';

import { ADMIN_ORDER_STATUS_LABEL_KEY, ADMIN_ORDER_STATUS_TONE } from '../constants';
import type { AdminOrderRowViewModel } from '../types';

export interface AdminOrderRowProps {
  order: AdminOrderRowViewModel;
  onPressDetails: (orderId: string) => void;
}

export function AdminOrderRow({ order, onPressDetails }: AdminOrderRowProps) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const statusLabel = t(ADMIN_ORDER_STATUS_LABEL_KEY[order.status] as never);
  const statusTone = ADMIN_ORDER_STATUS_TONE[order.status];
  const paymentLabel = order.isPaid
    ? t('admin.orders.status.paid')
    : t('admin.orders.status.unpaid');

  return (
    <AppCard
      padding="md"
      style={{ gap: theme.spacing.sm }}
      onPress={() => onPressDetails(order.id)}
    >
      <View style={[styles.spaceBetweenRow, { gap: theme.spacing.sm }]}>
        <AppText
          variant="title"
          color="textPrimary"
          tabularNums
          numberOfLines={1}
          style={styles.ltrText}
        >
          {t('admin.orders.orderPrefix', { id: order.shortId })}
        </AppText>
        <AppText variant="caption" color="textMuted" tabularNums numberOfLines={1}>
          {order.formattedDate}
        </AppText>
      </View>

      <View style={[styles.spaceBetweenRow, { gap: theme.spacing.sm }]}>
        <AppText
          variant="bodySmall"
          color="textSecondary"
          numberOfLines={1}
          style={styles.customerText}
        >
          {order.customerLine}
        </AppText>
        <AppText variant="caption" color="textMuted" tabularNums numberOfLines={1}>
          {t('admin.orders.itemsCount', { count: order.itemsCount })}
        </AppText>
      </View>

      <View style={[styles.badgeRow, { gap: theme.spacing.xs }]}>
        <StatusBadge label={statusLabel} tone={statusTone} />
        <StatusBadge label={paymentLabel} tone={order.isPaid ? 'success' : 'warning'} />
      </View>

      <AppDivider />

      <View style={[styles.spaceBetweenRow, { gap: theme.spacing.sm }]}>
        <PriceDisplay amount={order.totalOrderPrice} size="sm" compact />
        <AppButton
          label={t('admin.orders.viewDetails')}
          variant="secondary"
          size="sm"
          onPress={() => onPressDetails(order.id)}
        />
      </View>
    </AppCard>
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
    minWidth: 0,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  ltrText: {
    writingDirection: 'ltr',
  },
});
