import { TicketPercent } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CouponCard } from '@/components/commerce/CouponCard';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { AppText } from '@/components/ui/AppText';
import { Pagination } from '@/components/ui/Pagination';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { useCouponsScreen } from '../hooks/useCouponsScreen';
import { CouponsSkeleton } from './CouponsSkeleton';

export function CouponsScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const { direction } = useDirection();
  const insets = useSafeAreaInsets();

  const {
    coupons,
    scrollViewRef,
    page,
    pageSize,
    hasNextPage,
    hasPreviousPage,
    isFetchingPage,
    appliedCouponId,
    copiedCouponId,
    applyingCouponId,
    isAuthenticated,
    isInitialLoading,
    isRefreshing,
    isError,
    errorMessage,
    isCouponExpiringSoon,
    getValidUntilLabel,
    handlers,
  } = useCouponsScreen();

  const countSlot =
    !isInitialLoading && !isError ? (
      <AppText variant="caption" color="textMuted" numberOfLines={1}>
        {t('coupons.availableCount', { count: coupons.length })}
      </AppText>
    ) : undefined;

  const showPagination = !isInitialLoading && !isError && (coupons.length > 0 || page > 1);

  return (
    <ScreenContainer
      scroll={false}
      padded={false}
      stickyFooter={
        showPagination ? (
          <Pagination
            page={page}
            totalPages={undefined}
            pageSize={pageSize}
            hasNextPage={hasNextPage}
            hasPreviousPage={hasPreviousPage}
            isLoading={isFetchingPage}
            onPageChange={handlers.handlePageChange}
            style={{ paddingBottom: Math.max(insets.bottom, theme.spacing.md) }}
          />
        ) : undefined
      }
    >
      <ScreenHeader
        variant="stack"
        showBack
        title={t('coupons.title')}
        onBackPress={handlers.handleBack}
        rightSlot={countSlot}
      />

      <ScrollView
        ref={scrollViewRef}
        style={[styles.flex, { direction }]}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingHorizontal: theme.spacing.screenPadding,
            paddingTop: theme.spacing.lg,
            paddingBottom: theme.spacing.xxxl,
            gap: theme.spacing.lg,
          },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handlers.handleRefresh}
            tintColor={theme.colors.accentBrand}
            colors={[theme.colors.accentBrand]}
          />
        }
      >
        <View style={{ gap: theme.spacing.xs }}>
          <AppText variant="body" color="textSecondary">
            {t('coupons.introSubtitle')}
          </AppText>
          {!isAuthenticated && !isInitialLoading && !isError && coupons.length > 0 ? (
            <AppText variant="caption" color="textMuted">
              {t('coupons.guestApplyHint')}
            </AppText>
          ) : null}
        </View>

        {isInitialLoading ? (
          <CouponsSkeleton count={3} />
        ) : isError ? (
          <ErrorState
            title={t('coupons.loadError')}
            description={errorMessage || undefined}
            onRetry={handlers.handleRetry}
          />
        ) : coupons.length === 0 ? (
          <EmptyState
            layout="open"
            icon={TicketPercent}
            title={t('coupons.emptyTitle')}
            description={t('coupons.emptySubtitle')}
            actionLabel={t('cart.browseProducts')}
            onAction={handlers.handleBack}
          />
        ) : (
          <View style={{ gap: theme.spacing.listGap }}>
            {coupons.map((coupon) => {
              const isApplied = appliedCouponId === coupon._id;
              const isCopied = copiedCouponId === coupon._id;
              const state = isApplied ? 'applied' : isCopied ? 'copied' : 'default';

              return (
                <CouponCard
                  key={coupon._id}
                  variant="full"
                  code={coupon.name}
                  discountLabel={t('coupons.discountOff', { discount: coupon.discount })}
                  description={t('coupons.validUntil', {
                    date: getValidUntilLabel(coupon.expire),
                  })}
                  expiresSoon={isCouponExpiringSoon(coupon.expire)}
                  expiresSoonLabel={t('coupons.expiresSoon')}
                  state={state}
                  applying={applyingCouponId === coupon._id}
                  copyLabel={t('coupons.copyCode')}
                  copiedLabel={t('coupons.copied')}
                  applyLabel={t('coupons.applyToCart')}
                  appliedLabel={t('coupons.applied')}
                  onCopy={() => {
                    void handlers.handleCopyCoupon(coupon);
                  }}
                  onApply={() => handlers.handleApplyCoupon(coupon)}
                />
              );
            })}
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
});
