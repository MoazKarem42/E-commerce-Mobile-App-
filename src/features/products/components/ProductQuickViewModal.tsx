import { ChevronRight, ShoppingBag } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppImage } from '@/components/common/AppImage';
import { ColorSelector } from '@/components/commerce/ColorSelector';
import { DiscountBadge } from '@/components/commerce/DiscountBadge';
import { PriceDisplay } from '@/components/commerce/PriceDisplay';
import { QuantityStepper } from '@/components/commerce/QuantityStepper';
import { RatingDisplay } from '@/components/commerce/RatingDisplay';
import { StockIndicator } from '@/components/commerce/StockIndicator';
import { AppBottomSheet } from '@/components/feedback/AppBottomSheet';
import { AppBadge } from '@/components/ui/AppBadge';
import { AppButton } from '@/components/ui/AppButton';
import { AppDivider } from '@/components/ui/AppDivider';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { formatCurrency } from '@/utils/format';

import { useProductQuickViewModal } from '../hooks/useProductQuickViewModal';
import type { QuickViewProductInput } from '../types/quick-view.types';

export interface ProductQuickViewModalProps {
  product: QuickViewProductInput | null;
  onClose: () => void;
}

const THUMB_SIZE = 104;
const QUICK_VIEW_SNAP_POINTS = ['75%', '90%'];

export function ProductQuickViewModal({ product, onClose }: ProductQuickViewModalProps) {
  const { theme } = useAppTheme();
  const { language, rowDirection, iconMirrorStyle } = useDirection();
  const { t } = useTranslation();

  const vm = useProductQuickViewModal({ product, onClose });

  const hasDiscount =
    vm.priceInfo.discountPercent !== undefined && vm.priceInfo.discountPercent > 0;

  const availabilityLabel = vm.outOfStock
    ? t('quickView.outOfStock')
    : vm.isLowStock
      ? t('productDetails.lowStockCount', { count: vm.stockQuantity })
      : t('common.inStock');

  const ctaLabel = vm.outOfStock
    ? t('quickView.outOfStock')
    : t('quickView.addToCartWithPrice', {
        price: formatCurrency(vm.priceInfo.currentPrice * vm.quantity, 'EGP', language),
      });

  const footer = vm.hasProduct ? (
    <View style={{ gap: theme.spacing.sm }}>
      <AppButton
        variant="primary"
        size="lg"
        fullWidth
        loading={vm.isAddingToCart}
        disabled={vm.outOfStock || vm.isAddingToCart}
        label={ctaLabel}
        startIcon={
          <ShoppingBag
            size={theme.sizing.iconSize.md}
            color={theme.colors.accentForeground}
            strokeWidth={2}
          />
        }
        onPress={() => void vm.handleAddToCart()}
      />
      <AppButton
        variant="ghost"
        size="sm"
        fullWidth
        label={t('quickView.viewFullDetails')}
        endIcon={
          <View style={iconMirrorStyle}>
            <ChevronRight
              size={theme.sizing.iconSize.sm}
              color={theme.colors.accentText}
              strokeWidth={2}
            />
          </View>
        }
        onPress={vm.handleViewFullDetails}
      />
    </View>
  ) : undefined;

  return (
    <AppBottomSheet
      visible={vm.visible}
      onClose={onClose}
      title={t('quickView.title')}
      snapPoints={QUICK_VIEW_SNAP_POINTS}
      scrollable
      footer={footer}
    >
      {vm.hasProduct ? (
        <View style={{ gap: theme.spacing.md }}>
          <View
            style={[
              styles.summaryRow,
              {
                flexDirection: rowDirection,
                gap: theme.spacing.md,
              },
            ]}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('quickView.viewFullDetails')}
              onPress={vm.handleViewFullDetails}
              style={({ pressed }) => [
                styles.thumbWrapper,
                {
                  backgroundColor: theme.colors.surfaceControl,
                  borderColor: theme.colors.borderSubtle,
                  borderWidth: theme.sizing.borderWidth,
                  borderRadius: theme.radius.sm,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <AppImage
                source={vm.imageUri ? { uri: vm.imageUri } : undefined}
                contentFit="cover"
                radius="sm"
                style={styles.fillImage}
              />
              {hasDiscount ? (
                <View
                  pointerEvents="none"
                  style={[styles.badgeOverlay, { top: theme.spacing.xs, start: theme.spacing.xs }]}
                >
                  <DiscountBadge discountPercent={vm.priceInfo.discountPercent ?? 0} size="sm" />
                </View>
              ) : null}
            </Pressable>

            <View style={[styles.infoColumn, { gap: theme.spacing.xs }]}>
              <View
                style={[styles.metaRow, { flexDirection: rowDirection, gap: theme.spacing.xs }]}
              >
                {vm.brandName ? (
                  <AppBadge label={vm.brandName} tone="neutral" shape="tag" size="sm" />
                ) : null}
                {vm.hasKnownStock ? (
                  <StockIndicator
                    status={vm.outOfStock ? 'outOfStock' : vm.isLowStock ? 'lowStock' : 'inStock'}
                    count={vm.isLowStock ? vm.stockQuantity : undefined}
                    label={availabilityLabel}
                  />
                ) : null}
              </View>

              <AppText variant="subheading" color="textPrimary" numberOfLines={2}>
                {vm.title}
              </AppText>

              {vm.ratingsAverage !== undefined ? (
                <RatingDisplay
                  rating={vm.ratingsAverage}
                  reviewCount={vm.ratingsQuantity}
                  size="sm"
                />
              ) : null}

              <PriceDisplay
                amount={vm.priceInfo.currentPrice}
                originalAmount={vm.priceInfo.originalPrice}
                currency="EGP"
                size="md"
              />
            </View>
          </View>

          <AppDivider />

          {vm.colorOptions.length > 0 ? (
            <>
              <ColorSelector
                title={t('quickView.color')}
                options={vm.colorOptions}
                selectedId={vm.selectedColor}
                onSelect={vm.handleSelectColor}
              />
              <AppDivider />
            </>
          ) : null}

          <View style={{ gap: theme.spacing.xs }}>
            <View
              style={[
                styles.quantityRow,
                {
                  flexDirection: rowDirection,
                  gap: theme.spacing.md,
                },
              ]}
            >
              <AppText variant="title" color="textPrimary">
                {t('quickView.quantity')}
              </AppText>
              <QuantityStepper
                value={vm.quantity}
                min={1}
                max={vm.maxQuantity}
                disabled={vm.outOfStock}
                size="md"
                decrementLabel={t('common.decreaseQuantity')}
                incrementLabel={t('common.increaseQuantity')}
                onChange={vm.handleQuantityChange}
              />
            </View>

            {vm.hasReachedMaxStock ? (
              <AppText variant="caption" color="warningForeground">
                {t('quickView.maxStockReached', { count: vm.stockQuantity })}
              </AppText>
            ) : null}
          </View>
        </View>
      ) : null}
    </AppBottomSheet>
  );
}

const styles = StyleSheet.create({
  summaryRow: {
    alignItems: 'flex-start',
  },
  thumbWrapper: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    overflow: 'hidden',
    position: 'relative',
    flexShrink: 0,
  },
  fillImage: {
    width: '100%',
    height: '100%',
  },
  badgeOverlay: {
    position: 'absolute',
  },
  infoColumn: {
    flex: 1,
  },
  metaRow: {
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  quantityRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
