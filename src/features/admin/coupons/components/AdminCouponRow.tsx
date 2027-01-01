import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppBadge } from '@/components/ui/AppBadge';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppDivider } from '@/components/ui/AppDivider';
import { AppText } from '@/components/ui/AppText';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAppTheme } from '@/hooks/useAppTheme';
import { formatTimestamp } from '@/utils/format';

import { isCouponActive } from '../constants';
import type { CouponDto } from '../types';

export interface AdminCouponRowProps {
  coupon: CouponDto;
  language: string;
  onEdit: (coupon: CouponDto) => void;
  onDelete: (coupon: CouponDto) => void;
  disabled?: boolean;
}

function formatCouponDate(expire: string, language: string): string {
  const parsed = new Date(expire);
  if (Number.isNaN(parsed.getTime())) {
    return '—';
  }
  const locale = language.startsWith('ar') ? 'ar-EG-u-nu-latn' : 'en-US';
  try {
    return new Intl.DateTimeFormat(locale, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(parsed);
  } catch {
    return formatTimestamp(parsed, 'MMM d, yyyy');
  }
}

export function AdminCouponRow({
  coupon,
  language,
  onEdit,
  onDelete,
  disabled = false,
}: AdminCouponRowProps) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const isActive = isCouponActive(coupon.expire);
  const formattedExpire = formatCouponDate(coupon.expire, language);
  const formattedCode = coupon.name.toUpperCase();

  return (
    <AppCard variant="surface" padding="md" bordered style={styles.card}>
      <View style={{ gap: theme.spacing.sm }}>
        <View style={[styles.headerRow, { gap: theme.spacing.sm }]}>
          <AppText
            variant="title"
            color="textPrimary"
            numberOfLines={1}
            style={[styles.codeText, styles.ltrText]}
          >
            {formattedCode}
          </AppText>
          <AppBadge
            label={t('admin.coupons.card.offPercent', { percent: coupon.discount })}
            tone="brandSubtle"
            size="sm"
            shape="tag"
          />
        </View>

        <View style={[styles.metaRow, { gap: theme.spacing.sm }]}>
          <StatusBadge
            label={isActive ? t('admin.coupons.status.active') : t('admin.coupons.status.expired')}
            tone={isActive ? 'success' : 'error'}
          />
          <AppText variant="bodySmall" color="textSecondary" tabularNums numberOfLines={1}>
            {isActive
              ? t('admin.coupons.card.expiresOn', { date: formattedExpire })
              : t('admin.coupons.card.expiredOn', { date: formattedExpire })}
          </AppText>
        </View>

        <AppDivider />

        <View style={[styles.actionsRow, { gap: theme.spacing.md }]}>
          <AppButton
            label={t('admin.common.edit')}
            variant="secondary"
            size="sm"
            disabled={disabled}
            onPress={() => onEdit(coupon)}
          />
          <AppButton
            label={t('admin.common.delete')}
            variant="destructive"
            size="sm"
            disabled={disabled}
            onPress={() => onDelete(coupon)}
          />
        </View>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  codeText: {
    flex: 1,
    minWidth: 0,
  },
  ltrText: {
    writingDirection: 'ltr',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    width: '100%',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    width: '100%',
  },
});
