import React from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AddressCard } from '@/components/commerce/AddressCard';
import { OrderSummaryCard } from '@/components/commerce/OrderSummaryCard';
import { ErrorState } from '@/components/feedback/ErrorState';
import { OrderStatusSkeleton } from '@/components/feedback/Skeleton';
import { AppButton } from '@/components/ui/AppButton';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { useOrderConfirmationScreen } from '../hooks/useOrderConfirmationScreen';
import { StatusHeroCard } from './StatusHeroCard';

export function OrderConfirmationScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const {
    order,
    reference,
    formattedDate,
    paymentBadgeLabel,
    paymentBadgeTone,
    shippingAddressLine,
    summaryRows,
    formattedTotal,
    isInitialLoading,
    isErrorState,
    error,
    handlers,
  } = useOrderConfirmationScreen();

  if (isInitialLoading) {
    return (
      <ScreenContainer scroll={false} padded={false} edges={['top', 'bottom', 'left', 'right']}>
        <View
          style={{
            paddingHorizontal: theme.spacing.screenPadding,
            paddingTop: theme.spacing.xxl,
          }}
        >
          <OrderStatusSkeleton />
        </View>
      </ScreenContainer>
    );
  }

  if (isErrorState || !order) {
    return (
      <ScreenContainer scroll={false} padded={false} edges={['top', 'bottom', 'left', 'right']}>
        <View
          style={[
            styles.stateContainer,
            {
              paddingHorizontal: theme.spacing.screenPadding,
              paddingTop: theme.spacing.xxl,
              gap: theme.spacing.md,
            },
          ]}
        >
          <ErrorState
            error={error}
            title={t('checkout.loadError')}
            onRetry={handlers.handleRetry}
          />
          <AppButton
            label={t('checkout.continueShopping')}
            variant="secondary"
            size="lg"
            fullWidth
            onPress={handlers.handleContinueShopping}
          />
        </View>
      </ScreenContainer>
    );
  }

  const metaText = `${t('checkout.referenceLabel', { ref: `\u2066${reference}\u2069` })} · ${formattedDate}`;

  return (
    <ScreenContainer scroll={false} padded={false} edges={['top', 'bottom', 'left', 'right']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          {
            paddingHorizontal: theme.spacing.screenPadding,
            paddingTop: theme.spacing.xxl,
            paddingBottom: theme.spacing.xxl,
            gap: theme.spacing.lg,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <StatusHeroCard
          tone="success"
          title={t('checkout.confirmationTitle')}
          metaText={metaText}
          badgeLabel={paymentBadgeLabel}
          badgeTone={paymentBadgeTone}
        />

        <AddressCard
          mode="snapshot"
          eyebrow={t('checkout.shippingTo')}
          label={order.shippingAddress.city}
          phone={order.shippingAddress.phone}
          addressLine={shippingAddressLine}
        />

        <OrderSummaryCard
          title={t('checkout.orderSummaryTitle')}
          rows={summaryRows}
          totalLabel={t('checkout.total')}
          totalValue={formattedTotal}
        />

        <View style={{ gap: theme.spacing.sm }}>
          <AppButton
            label={t('checkout.viewMyOrders')}
            variant="primary"
            size="lg"
            fullWidth
            onPress={handlers.handleViewOrders}
          />
          <AppButton
            label={t('checkout.continueShopping')}
            variant="secondary"
            size="lg"
            fullWidth
            onPress={handlers.handleContinueShopping}
          />
        </View>
      </ScrollView>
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
  stateContainer: {
    flex: 1,
  },
});
