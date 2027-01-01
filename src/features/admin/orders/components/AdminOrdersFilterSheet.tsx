import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppBottomSheet } from '@/components/feedback/AppBottomSheet';
import { AppRadio } from '@/components/forms/AppRadio';
import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';

import { ADMIN_ORDER_PAYMENT_FILTER_LABEL_KEY, ADMIN_ORDER_PAYMENT_FILTERS } from '../constants';
import type { AdminOrderPaymentFilter } from '../types';

export interface AdminOrdersFilterSheetProps {
  visible: boolean;
  appliedPayment: AdminOrderPaymentFilter;
  onApply: (payment: AdminOrderPaymentFilter) => void;
  onReset: () => void;
  onClose: () => void;
}

function FilterSheetSession({
  visible,
  appliedPayment,
  onApply,
  onReset,
  onClose,
}: AdminOrdersFilterSheetProps) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const [payment, setPayment] = useState<AdminOrderPaymentFilter>(appliedPayment);

  const handleApply = () => {
    onApply(payment);
  };

  const handleReset = () => {
    setPayment('all');
    onReset();
  };

  return (
    <AppBottomSheet
      visible={visible}
      onClose={onClose}
      title={t('admin.orders.filters.title')}
      scrollable={false}
      footer={
        <View style={[styles.footerRow, { gap: theme.spacing.sm }]}>
          <View style={styles.footerAction}>
            <AppButton
              label={t('admin.common.reset')}
              variant="secondary"
              size="md"
              onPress={handleReset}
              fullWidth
            />
          </View>
          <View style={styles.footerAction}>
            <AppButton
              label={t('admin.common.apply')}
              variant="primary"
              size="md"
              onPress={handleApply}
              fullWidth
            />
          </View>
        </View>
      }
    >
      <View style={{ gap: theme.spacing.sm }}>
        <AppText variant="overline" color="textMuted">
          {t('admin.orders.filters.paymentSection')}
        </AppText>

        {ADMIN_ORDER_PAYMENT_FILTERS.map((option) => (
          <AppRadio
            key={option}
            variant="card"
            selected={payment === option}
            label={t(ADMIN_ORDER_PAYMENT_FILTER_LABEL_KEY[option] as never)}
            onSelect={() => setPayment(option)}
          />
        ))}
      </View>
    </AppBottomSheet>
  );
}

export function AdminOrdersFilterSheet(props: AdminOrdersFilterSheetProps) {
  return <FilterSheetSession key={props.visible ? 'open' : 'closed'} {...props} />;
}

const styles = StyleSheet.create({
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerAction: {
    flex: 1,
  },
});
