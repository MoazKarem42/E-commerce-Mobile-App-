import { Banknote, CreditCard, MapPin, ShoppingBag } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { AddressCard } from '@/components/commerce/AddressCard';
import { OrderSummaryCard } from '@/components/commerce/OrderSummaryCard';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { InlineBanner } from '@/components/feedback/InlineBanner';
import { Skeleton } from '@/components/feedback/Skeleton';
import { AppRadio } from '@/components/forms/AppRadio';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { SectionHeader } from '@/components/layout/SectionHeader';
import { StickyActionBar } from '@/components/layout/StickyActionBar';
import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { AddressFormSheet } from '@/features/addresses';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { hasValidPostalCode } from '../constants';
import { formatAddressLine, useCheckoutScreen } from '../hooks/useCheckoutScreen';
import { CheckoutSkeleton } from './CheckoutSkeleton';

export function CheckoutScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const {
    addresses,
    selectedAddressId,
    paymentMethod,
    hasMissingPostalCodeAddresses,
    itemsCount,
    formattedTotal,
    summaryRows,
    submitError,
    isInitialLoading,
    isErrorState,
    loadError,
    isCartEmpty,
    isRefreshing,
    isSubmitting,
    isAddressSheetVisible,
    canPlaceOrder,
    handlers,
  } = useCheckoutScreen();

  const header = (
    <ScreenHeader
      variant="stack"
      title={t('checkout.title')}
      showBack
      onBackPress={handlers.handleBack}
    />
  );

  if (isInitialLoading) {
    return (
      <ScreenContainer
        scroll={false}
        padded={false}
        stickyFooter={
          <StickyActionBar>
            <Skeleton width="100%" height={theme.sizing.buttonHeight.lg} radius="button" />
          </StickyActionBar>
        }
      >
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
            },
          ]}
        >
          <ErrorState
            error={loadError}
            title={t('checkout.loadError')}
            onRetry={handlers.handleRetryLoad}
          />
        </View>
      </ScreenContainer>
    );
  }

  if (isCartEmpty) {
    return (
      <ScreenContainer scroll={false} padded={false}>
        {header}
        <View style={[styles.centeredState, { paddingHorizontal: theme.spacing.screenPadding }]}>
          <EmptyState
            icon={ShoppingBag}
            title={t('checkout.emptyCartTitle')}
            description={t('checkout.emptyCartSubtitle')}
            actionLabel={t('checkout.backToCart')}
            actionVariant="primary"
            onAction={handlers.handleBackToCart}
          />
        </View>
      </ScreenContainer>
    );
  }

  const stickyFooter = (
    <StickyActionBar>
      <View style={{ gap: theme.spacing.xs }}>
        {!canPlaceOrder && !isSubmitting ? (
          <AppText variant="caption" color="textSecondary" align="center">
            {t('checkout.disabledCtaHint')}
          </AppText>
        ) : null}
        <AppButton
          label={
            isSubmitting
              ? t('checkout.placingOrder')
              : t('checkout.placeOrder', { total: formattedTotal })
          }
          variant="primary"
          size="lg"
          fullWidth
          loading={isSubmitting}
          disabled={!canPlaceOrder}
          onPress={() => void handlers.handlePlaceOrder()}
        />
      </View>
    </StickyActionBar>
  );

  return (
    <ScreenContainer scroll={false} padded={false} stickyFooter={stickyFooter}>
      {header}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          {
            paddingHorizontal: theme.spacing.screenPadding,
            paddingTop: theme.spacing.lg,
            paddingBottom: theme.spacing.xxl,
            gap: theme.spacing.xl,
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
        {submitError ? <InlineBanner tone="danger" message={submitError} /> : null}

        <View style={{ gap: theme.spacing.md }}>
          <SectionHeader
            title={t('checkout.deliveryAddress')}
            size="md"
            actionLabel={addresses.length > 0 ? t('addresses.addButton') : undefined}
            onActionPress={addresses.length > 0 ? handlers.handleAddAddress : undefined}
          />

          {hasMissingPostalCodeAddresses ? (
            <InlineBanner tone="warning" message={t('checkout.missingPostalCodeBanner')} />
          ) : null}

          {addresses.length === 0 ? (
            <EmptyState
              layout="card"
              compact
              icon={MapPin}
              title={t('checkout.noAddressTitle')}
              description={t('checkout.noAddressSubtitle')}
              actionLabel={t('checkout.addAddress')}
              onAction={handlers.handleAddAddress}
            />
          ) : (
            <View style={{ gap: theme.spacing.sm }}>
              {addresses.map((address) => {
                const validPostal = hasValidPostalCode(address);
                return (
                  <AddressCard
                    key={address._id}
                    mode="selectable"
                    label={address.alias}
                    phone={address.phone}
                    addressLine={formatAddressLine(address)}
                    selected={selectedAddressId === address._id}
                    disabled={!validPostal || isSubmitting}
                    warningMessage={
                      !validPostal ? t('checkout.missingPostalCodeWarning') : undefined
                    }
                    onSelect={() => handlers.handleSelectAddress(address)}
                  />
                );
              })}
            </View>
          )}
        </View>

        <View style={{ gap: theme.spacing.md }}>
          <SectionHeader title={t('checkout.paymentMethod')} size="md" />

          <View style={{ gap: theme.spacing.sm }}>
            <AppRadio
              variant="card"
              selected={paymentMethod === 'cash'}
              disabled={isSubmitting}
              onSelect={() => handlers.handleSelectPaymentMethod('cash')}
              label={t('checkout.codTitle')}
              description={t('checkout.codDescription')}
              leadingIcon={
                <Banknote size={theme.sizing.iconSize.lg} color={theme.colors.textSecondary} />
              }
            />

            <AppRadio
              variant="card"
              selected={paymentMethod === 'card'}
              disabled={isSubmitting}
              onSelect={() => handlers.handleSelectPaymentMethod('card')}
              label={t('checkout.paymobTitle')}
              description={t('checkout.paymobDescription')}
              leadingIcon={
                <CreditCard size={theme.sizing.iconSize.lg} color={theme.colors.textSecondary} />
              }
            />
          </View>
        </View>

        <OrderSummaryCard
          title={t('checkout.orderSummary', { count: itemsCount })}
          rows={summaryRows}
          totalLabel={t('checkout.total')}
          totalValue={formattedTotal}
        />
      </ScrollView>

      <AddressFormSheet
        visible={isAddressSheetVisible}
        address={null}
        onClose={handlers.handleCloseAddressSheet}
        onSaved={handlers.handleAddressSaved}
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
  centeredState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
