import type { ImageSource } from 'expo-image';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppImage } from '@/components/common/AppImage';
import { AppBadge, type AppBadgeTone } from '@/components/ui/AppBadge';
import { AppButton } from '@/components/ui/AppButton';
import { AppDivider } from '@/components/ui/AppDivider';
import { AppSurface } from '@/components/ui/AppSurface';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { formatCurrency } from '@/utils/format';

export interface OrderCardProps {
  orderNumber: string;
  date: string;
  paymentLabel?: string;
  statusLabel: string;
  statusTone?: AppBadgeTone;
  paymentStatusLabel?: string;
  paymentStatusTone?: AppBadgeTone;
  itemTitle: string;
  itemMeta?: string;
  itemImageSource?: ImageSource;
  extraItemsCount?: number;
  extraItemsLabel?: string;
  total: number;
  currency?: string;
  totalLabel?: string;
  canCancel?: boolean;
  cancelLabel?: string;
  onPress?: () => void;
  onCancel?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function OrderCard({
  orderNumber,
  date,
  paymentLabel,
  statusLabel,
  statusTone = 'warning',
  paymentStatusLabel,
  paymentStatusTone = 'neutral',
  itemTitle,
  itemMeta,
  itemImageSource,
  extraItemsCount = 0,
  extraItemsLabel,
  total,
  currency = 'EGP',
  totalLabel,
  canCancel = false,
  cancelLabel,
  onPress,
  onCancel,
  style,
}: OrderCardProps) {
  const { theme } = useAppTheme();
  const { language, rowDirection } = useDirection();
  const { t } = useTranslation();

  const metaLine = paymentLabel ? `${date} · ${paymentLabel}` : date;
  const resolvedTotalLabel = totalLabel ?? t('components.total');
  const resolvedCancelLabel = cancelLabel ?? t('components.cancelOrder');
  const resolvedExtraLabel =
    extraItemsLabel ?? t('components.moreItems', { count: extraItemsCount });

  const body = (
    <View style={[styles.content, { gap: theme.spacing.md }]}>
      <View style={[styles.header, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
        <View style={[styles.orderMeta, { gap: theme.spacing.xxs }]}>
          <AppText variant="title" color="textPrimary" tabularNums numberOfLines={1}>
            {orderNumber}
          </AppText>
          <AppText variant="caption" color="textSecondary" numberOfLines={1}>
            {metaLine}
          </AppText>
        </View>

        <View style={[styles.badges, { gap: theme.spacing.xs }]}>
          <AppBadge label={statusLabel} tone={statusTone} size="sm" shape="pill" />
          {paymentStatusLabel ? (
            <AppBadge label={paymentStatusLabel} tone={paymentStatusTone} size="sm" shape="pill" />
          ) : null}
        </View>
      </View>

      <View style={[styles.itemRow, { flexDirection: rowDirection, gap: theme.spacing.md }]}>
        <View
          style={[
            styles.thumbWrapper,
            {
              width: theme.sizing.thumbnailSize.sm,
              height: theme.sizing.thumbnailSize.sm,
              borderRadius: theme.radius.sm,
              backgroundColor: theme.colors.surfaceControl,
            },
          ]}
        >
          <AppImage source={itemImageSource} contentFit="cover" radius="sm" style={styles.thumb} />
        </View>

        <View style={[styles.itemDetails, { gap: theme.spacing.xxs }]}>
          <AppText variant="body" color="textPrimary" weight="medium" numberOfLines={2}>
            {itemTitle}
          </AppText>
          {itemMeta ? (
            <AppText variant="caption" color="textSecondary" numberOfLines={1}>
              {itemMeta}
            </AppText>
          ) : null}
          {extraItemsCount > 0 ? (
            <AppText variant="caption" color="textMuted" numberOfLines={1}>
              {resolvedExtraLabel}
            </AppText>
          ) : null}
        </View>
      </View>

      <AppDivider />

      <View style={[styles.totalRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
        <AppText variant="body" color="textSecondary">
          {resolvedTotalLabel}
        </AppText>
        <AppText variant="subheading" color="textPrimary" tabularNums>
          {formatCurrency(total, currency, language)}
        </AppText>
      </View>
    </View>
  );

  return (
    <AppSurface
      variant="card"
      radius="card"
      padding="lg"
      style={[styles.card, { gap: theme.spacing.md }, style]}
    >
      {onPress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${orderNumber}, ${statusLabel}`}
          onPress={onPress}
          style={({ pressed }) => ({ opacity: pressed ? 0.88 : 1 })}
        >
          {body}
        </Pressable>
      ) : (
        body
      )}

      {canCancel && onCancel ? (
        <AppButton
          label={resolvedCancelLabel}
          variant="destructive"
          size="sm"
          fullWidth
          onPress={onCancel}
        />
      ) : null}
    </AppSurface>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
  content: {
    width: '100%',
  },
  header: {
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  orderMeta: {
    flex: 1,
  },
  badges: {
    alignItems: 'flex-end',
    flexShrink: 0,
  },
  itemRow: {
    alignItems: 'center',
  },
  thumbWrapper: {
    overflow: 'hidden',
    flexShrink: 0,
  },
  thumb: {
    width: '100%',
    height: '100%',
  },
  itemDetails: {
    flex: 1,
  },
  totalRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
