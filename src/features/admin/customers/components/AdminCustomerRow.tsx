import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppAvatar } from '@/components/ui/AppAvatar';
import { AppBadge } from '@/components/ui/AppBadge';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppDivider } from '@/components/ui/AppDivider';
import { AppText } from '@/components/ui/AppText';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import type { AppLanguage } from '@/types/common';
import { formatTimestamp } from '@/utils/format';

import { ADMIN_CUSTOMER_ROLE_BADGE_TONES, ADMIN_CUSTOMER_ROLE_LABEL_KEYS } from '../constants';
import type { AuthUser } from '../types';

export interface AdminCustomerRowProps {
  customer: AuthUser;
  onViewDetails: (customer: AuthUser) => void;
}

function formatJoinedDate(isoDate: string, language: AppLanguage): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return '—';
  }
  const locale = language === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US';
  try {
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(parsed);
  } catch {
    return formatTimestamp(parsed, 'MMM d, yyyy');
  }
}

export function AdminCustomerRow({ customer, onViewDetails }: AdminCustomerRowProps) {
  const { theme } = useAppTheme();
  const { language, rowDirection } = useDirection();
  const { t } = useTranslation();

  const joinedDate = useMemo(
    () => formatJoinedDate(customer.createdAt, language),
    [customer.createdAt, language],
  );
  const phoneText = customer.phone?.trim() || null;

  return (
    <AppCard
      variant="surface"
      padding="md"
      bordered
      style={[styles.card, { gap: theme.spacing.md }]}
    >
      <View style={[styles.topRow, { flexDirection: rowDirection, gap: theme.spacing.md }]}>
        <AppAvatar source={customer.profileImg} name={customer.name} size="sm" bordered />

        <View style={[styles.info, { gap: theme.spacing.xxs }]}>
          <View style={[styles.nameRow, { flexDirection: rowDirection, gap: theme.spacing.xs }]}>
            <AppText variant="title" color="textPrimary" numberOfLines={1} style={styles.nameText}>
              {customer.name}
            </AppText>
            <StatusBadge
              label={
                customer.active
                  ? t('admin.customers.status.active')
                  : t('admin.customers.status.inactive')
              }
              tone={customer.active ? 'success' : 'neutral'}
            />
          </View>

          <AppText
            variant="bodySmall"
            color="textSecondary"
            numberOfLines={1}
            style={styles.ltrText}
          >
            {customer.email}
          </AppText>

          <AppText
            variant="bodySmall"
            color={phoneText ? 'textSecondary' : 'textMuted'}
            tabularNums={Boolean(phoneText)}
            numberOfLines={1}
            style={phoneText ? styles.ltrText : undefined}
          >
            {phoneText ?? t('admin.customers.card.noPhone')}
          </AppText>
        </View>
      </View>

      <AppDivider />

      <View style={[styles.bottomRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
        <View style={[styles.metaGroup, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
          <AppBadge
            label={t(ADMIN_CUSTOMER_ROLE_LABEL_KEYS[customer.role])}
            tone={ADMIN_CUSTOMER_ROLE_BADGE_TONES[customer.role]}
            size="sm"
            shape="pill"
          />
          <AppText variant="caption" color="textMuted" tabularNums numberOfLines={1}>
            {t('admin.customers.card.joinedOn', { date: joinedDate })}
          </AppText>
        </View>

        <AppButton
          label={t('admin.customers.viewDetails')}
          variant="secondary"
          size="sm"
          onPress={() => onViewDetails(customer)}
        />
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
  topRow: {
    alignItems: 'center',
    width: '100%',
  },
  info: {
    flex: 1,
    minWidth: 0,
  },
  nameRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  nameText: {
    flex: 1,
    minWidth: 0,
  },
  bottomRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  metaGroup: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  ltrText: {
    writingDirection: 'ltr',
  },
});
