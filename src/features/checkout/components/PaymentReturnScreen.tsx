import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ConfirmationDialog } from '@/components/feedback/ConfirmationDialog';
import { ErrorState } from '@/components/feedback/ErrorState';
import { ListGroup } from '@/components/layout/ListGroup';
import { ListRow } from '@/components/layout/ListRow';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { usePaymentReturnScreen } from '../hooks/usePaymentReturnScreen';
import { CheckoutSkeleton } from './CheckoutSkeleton';
import { StatusHeroCard } from './StatusHeroCard';

export function PaymentReturnScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const {
    order,
    reference,
    formattedAmount,
    statusText,
    isInitialLoading,
    isErrorState,
    error,
    isCheckingStatus,
    isRetryingPayment,
    isCancelling,
    cancelDialogVisible,
    canCancelOrder,
    handlers,
  } = usePaymentReturnScreen();

  const header = <ScreenHeader variant="minimal" />;

  if (isInitialLoading) {
    return (
      <ScreenContainer scroll={false} padded={false}>
        {header}
        <CheckoutSkeleton />
      </ScreenContainer>
    );
  }

  if (isErrorState) {
    return (
      <ScreenContainer scroll={false} padded={false}>
        {header}
        <View
          style={[
            styles.stateContainer,
            {
              paddingHorizontal: theme.spacing.screenPadding,
              paddingTop: theme.spacing.xl,
              gap: theme.spacing.md,
            },
          ]}
        >
          <ErrorState
            error={error}
            title={t('checkout.loadError')}
            onRetry={handlers.handleRetryLoad}
          />
          <AppButton
            label={t('checkout.viewMyOrders')}
            variant="secondary"
            size="lg"
            fullWidth
            onPress={handlers.handleViewOrders}
          />
        </View>
      </ScreenContainer>
    );
  }

  const isBusy = isCheckingStatus || isRetryingPayment || isCancelling;

  return (
    <ScreenContainer scroll={false} padded={false}>
      {header}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          {
            paddingHorizontal: theme.spacing.screenPadding,
            paddingTop: theme.spacing.md,
            paddingBottom: theme.spacing.xxxl,
            gap: theme.spacing.lg,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <StatusHeroCard
          tone="warning"
          title={t('checkout.paymentReturnTitle')}
          subtitle={t('checkout.paymentReturnSubtitle')}
          badgeLabel={t('checkout.paymentPendingBadge')}
          badgeTone="warning"
        />

        <ListGroup title={t('checkout.paymentReferenceTitle')}>
          <ListRow
            variant="keyValue"
            title={t('checkout.orderReference')}
            trailing={
              <AppText variant="price" color="textPrimary" tabularNums style={styles.ltrText}>
                {`#${reference}`}
              </AppText>
            }
          />
          <ListRow variant="keyValue" title={t('checkout.amount')} value={formattedAmount} />
          <ListRow
            variant="keyValue"
            title={t('checkout.status')}
            value={statusText}
            valueTone={order?.isPaid ? 'success' : 'muted'}
          />
        </ListGroup>

        <View style={{ gap: theme.spacing.sm }}>
          <AppButton
            label={t('checkout.checkPaymentStatus')}
            variant="primary"
            size="lg"
            fullWidth
            loading={isCheckingStatus}
            disabled={isRetryingPayment || isCancelling}
            onPress={() => void handlers.handleCheckStatus()}
          />
          <AppButton
            label={t('checkout.retryPayment')}
            variant="secondary"
            size="lg"
            fullWidth
            loading={isRetryingPayment}
            disabled={isCheckingStatus || isCancelling}
            onPress={() => void handlers.handleRetryPayment()}
          />
          <AppButton
            label={t('checkout.viewMyOrders')}
            variant="ghost"
            size="md"
            fullWidth
            disabled={isBusy}
            onPress={handlers.handleViewOrders}
          />
          {canCancelOrder ? (
            <AppButton
              label={t('checkout.cancelOrder')}
              variant="destructive"
              size="md"
              fullWidth
              disabled={isBusy}
              onPress={handlers.handleOpenCancelDialog}
            />
          ) : null}
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('checkout.contactSupportHint')}
          hitSlop={theme.sizing.hitSlop.md}
          onPress={handlers.handleContactSupport}
          style={({ pressed }) => [styles.supportLink, { opacity: pressed ? 0.7 : 1 }]}
        >
          <AppText variant="caption" color="accentText" align="center">
            {t('checkout.contactSupportHint')}
          </AppText>
        </Pressable>
      </ScrollView>

      <ConfirmationDialog
        visible={cancelDialogVisible}
        tone="danger"
        title={t('checkout.cancelOrderTitle')}
        description={t('checkout.cancelOrderMessage')}
        confirmLabel={t('checkout.cancelOrder')}
        cancelLabel={t('common.cancel')}
        loading={isCancelling}
        onConfirm={() => void handlers.handleConfirmCancelOrder()}
        onCancel={handlers.handleCloseCancelDialog}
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
  stateContainer: {
    flex: 1,
  },
  ltrText: {
    writingDirection: 'ltr',
  },
  supportLink: {
    alignSelf: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
});
