import { ShoppingCart } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { CartItem } from '@/components/commerce/CartItem';
import { OrderSummaryCard } from '@/components/commerce/OrderSummaryCard';
import { ConfirmationDialog } from '@/components/feedback/ConfirmationDialog';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { AppHeader } from '@/components/layout/AppHeader';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { StickyActionBar } from '@/components/layout/StickyActionBar';
import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { useCartScreen } from '../hooks';
import { CartCouponSection } from './CartCouponSection';
import { CartSkeleton } from './CartSkeleton';

export function CartScreen() {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();
  const { t } = useTranslation();

  const cartScreen = useCartScreen();

  if (!cartScreen.isHydrating && !cartScreen.isAuthenticated) {
    return (
      <ScreenContainer scroll={false} padded={false} backgroundVariant="primary">
        <AppHeader brandName={t('cart.guestHeaderTitle', { defaultValue: t('app.name') })} />
        <View
          style={[
            styles.centeredContainer,
            {
              paddingHorizontal: theme.spacing.screenPadding,
              gap: theme.spacing.md,
            },
          ]}
        >
          <EmptyState
            layout="card"
            tone="brand"
            icon={ShoppingCart}
            title={t('cart.guestTitle')}
            description={t('cart.guestSubtitle')}
            actionLabel={t('cart.signIn')}
            actionVariant="primary"
            onAction={cartScreen.handleSignIn}
            secondaryActionLabel={t('cart.createAccount')}
            onSecondaryAction={cartScreen.handleCreateAccount}
          />
          <AppButton
            label={t('cart.continueBrowsing')}
            variant="ghost"
            size="md"
            onPress={cartScreen.handleContinueBrowsing}
          />
        </View>
      </ScreenContainer>
    );
  }

  if (cartScreen.isHydrating || cartScreen.isInitialLoading) {
    return (
      <ScreenContainer scroll={false} padded={false} backgroundVariant="secondary">
        <ScreenHeader variant="stack" showBack={false} title={t('cart.title', { count: 0 })} />
        <CartSkeleton />
      </ScreenContainer>
    );
  }

  if (cartScreen.isError) {
    return (
      <ScreenContainer scroll={false} padded={false} backgroundVariant="secondary">
        <ScreenHeader variant="stack" showBack={false} title={t('cart.title', { count: 0 })} />
        <View
          style={[
            styles.errorContainer,
            {
              paddingHorizontal: theme.spacing.screenPadding,
              paddingTop: theme.spacing.lg,
            },
          ]}
        >
          <ErrorState
            error={cartScreen.error}
            title={t('cart.loadError')}
            retryLabel={t('cart.retry')}
            onRetry={cartScreen.handleRetry}
          />
        </View>
      </ScreenContainer>
    );
  }

  if (cartScreen.cart.isEmpty) {
    return (
      <ScreenContainer scroll={false} padded={false} backgroundVariant="secondary">
        <ScreenHeader variant="stack" showBack={false} title={t('cart.title', { count: 0 })} />
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[
            styles.emptyScrollContent,
            {
              paddingHorizontal: theme.spacing.screenPadding,
            },
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={cartScreen.isRefreshing}
              onRefresh={() => void cartScreen.handleRefresh()}
              tintColor={theme.colors.accent}
              colors={[theme.colors.accent]}
            />
          }
        >
          <EmptyState
            layout="open"
            tone="neutral"
            icon={ShoppingCart}
            title={t('cart.emptyTitle')}
            description={t('cart.emptySubtitle')}
            actionLabel={t('cart.browseProducts')}
            actionVariant="primary"
            onAction={cartScreen.handleContinueBrowsing}
            secondaryActionLabel={t('cart.viewActiveCoupons')}
            onSecondaryAction={cartScreen.handleBrowseCoupons}
          />
        </ScrollView>
      </ScreenContainer>
    );
  }

  const confirmDialog = cartScreen.confirmDialog;
  const dialogTitle =
    confirmDialog?.type === 'clear' ? t('cart.clearCartTitle') : t('cart.removeItemTitle');
  const dialogDescription =
    confirmDialog?.type === 'clear'
      ? t('cart.clearCartMessage')
      : confirmDialog?.title
        ? `${t('cart.removeItemMessage')}\n${confirmDialog.title}`
        : t('cart.removeItemMessage');
  const dialogConfirmLabel =
    confirmDialog?.type === 'clear' ? t('cart.clearCart') : t('common.remove');

  const stickyFooter = (
    <StickyActionBar includeSafeAreaBottom={false}>
      <View style={{ gap: theme.spacing.sm }}>
        <View style={[styles.totalRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
          <AppText variant="body" color="textSecondary">
            {t('cart.total')}
          </AppText>
          <AppText variant="priceLarge" color="textPrimary" tabularNums>
            {cartScreen.formattedTotal}
          </AppText>
        </View>
        {!cartScreen.canProceedToCheckout ? (
          <AppText variant="caption" color="warning" align="center">
            {t('cart.disabledCtaHint')}
          </AppText>
        ) : null}
        <AppButton
          label={t('cart.proceedToCheckout')}
          variant="primary"
          size="lg"
          fullWidth
          disabled={!cartScreen.canProceedToCheckout}
          onPress={cartScreen.handleProceedToCheckout}
        />
      </View>
    </StickyActionBar>
  );

  return (
    <ScreenContainer
      scroll={false}
      padded={false}
      keyboardAvoiding
      backgroundVariant="primary"
      stickyFooter={stickyFooter}
    >
      <ScreenHeader
        variant="stack"
        showBack={false}
        title={t('cart.title', { count: cartScreen.cart.totalQuantity })}
        rightSlot={
          <AppButton
            label={t('cart.clearCart')}
            variant="destructive"
            size="sm"
            disabled={cartScreen.isClearingCart || cartScreen.updatingItemIds.size > 0}
            onPress={cartScreen.handleRequestClearCart}
          />
        }
      />

      <ScrollView
        style={styles.flex}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingHorizontal: theme.spacing.screenPadding,
            paddingTop: theme.spacing.lg,
            paddingBottom: theme.spacing.xl,
            gap: theme.spacing.md,
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={cartScreen.isRefreshing}
            onRefresh={() => void cartScreen.handleRefresh()}
            tintColor={theme.colors.accent}
            colors={[theme.colors.accent]}
          />
        }
      >
        <View style={{ gap: theme.spacing.md }}>
          {cartScreen.cart.items.map((item) => {
            const hasPriceChange = cartScreen.priceChangedByItemId[item._id] !== undefined;
            const originalPrice = item.product.price > item.price ? item.product.price : undefined;

            return (
              <CartItem
                key={item._id}
                title={item.product.title}
                imageSource={item.product.imageCover ? { uri: item.product.imageCover } : undefined}
                variantLabel={item.color ? t('cart.colorLabel', { color: item.color }) : undefined}
                price={item.price}
                originalPrice={originalPrice}
                quantity={item.quantity}
                maxQuantity={cartScreen.stockMaxByItemId[item._id]}
                priceChangedMessage={
                  hasPriceChange
                    ? t('cart.priceChanged', { price: cartScreen.formatPrice(item.price) })
                    : undefined
                }
                stockErrorMessage={cartScreen.stockErrorByItemId[item._id]}
                loading={cartScreen.updatingItemIds.has(item._id)}
                removeLabel={t('cart.removeItemTitle')}
                onQuantityChange={(next) => void cartScreen.handleQuantityChange(item, next)}
                onRemove={() => cartScreen.handleRequestRemoveItem(item)}
                onPress={() => cartScreen.handleOpenProduct(item.product._id)}
              />
            );
          })}
        </View>

        <CartCouponSection
          couponInput={cartScreen.couponInput}
          onCouponInputChange={cartScreen.handleCouponInputChange}
          onApply={() => void cartScreen.handleApplyCoupon()}
          onRemove={() => void cartScreen.handleRemoveCoupon()}
          onBrowseCoupons={cartScreen.handleBrowseCoupons}
          appliedCouponCode={cartScreen.appliedCouponCode}
          hasAppliedCoupon={cartScreen.hasAppliedCoupon}
          couponSavings={cartScreen.couponSavings}
          formattedSavings={cartScreen.formattedSavings}
          errorMessage={cartScreen.couponError}
          applying={cartScreen.isApplyingCoupon}
          removing={cartScreen.isRemovingCoupon}
        />

        <OrderSummaryCard
          rows={cartScreen.summaryRows}
          totalLabel={t('cart.total')}
          totalValue={cartScreen.formattedTotal}
        />
      </ScrollView>

      <ConfirmationDialog
        visible={confirmDialog !== null}
        title={dialogTitle}
        description={dialogDescription}
        tone="danger"
        confirmLabel={dialogConfirmLabel}
        cancelLabel={t('common.cancel')}
        loading={cartScreen.isConfirmLoading}
        onConfirm={() => void cartScreen.handleConfirmDialog()}
        onCancel={cartScreen.handleCancelDialog}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  centeredContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorContainer: {
    flex: 1,
  },
  emptyScrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    flexGrow: 1,
  },
  totalRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
