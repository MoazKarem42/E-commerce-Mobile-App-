import type { ImageSource } from 'expo-image';
import { Eye, Heart, Trash2 } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  type GestureResponderEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';

import { AppImage } from '@/components/common/AppImage';
import { ProductCardSkeleton } from '@/components/feedback/Skeleton';
import { AppBadge } from '@/components/ui/AppBadge';
import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { IconButton } from '@/components/ui/IconButton';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

import { DiscountBadge } from './DiscountBadge';
import { PriceDisplay } from './PriceDisplay';
import { RatingDisplay } from './RatingDisplay';

export type ProductCardVariant = 'grid' | 'horizontal';

export interface ProductCardProps {
  title: string;
  imageSource?: ImageSource;
  price: number;
  originalPrice?: number;
  currency?: string;
  discountPercent?: number;
  rating?: number;
  reviewCount?: number;
  subtitle?: string;
  variant?: ProductCardVariant;
  wishlisted?: boolean;
  outOfStock?: boolean;
  outOfStockLabel?: string;
  loading?: boolean;
  addingToCart?: boolean;
  removing?: boolean;
  onPress?: () => void;
  onToggleWishlist?: () => void;
  onAddToCart?: () => void;
  onRemove?: () => void;
  onQuickView?: () => void;
  addToCartLabel?: string;
  wishlistLabel?: string;
  removeLabel?: string;
  quickViewLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export function ProductCard({
  title,
  imageSource,
  price,
  originalPrice,
  currency = 'EGP',
  discountPercent,
  rating,
  reviewCount,
  subtitle,
  variant = 'grid',
  wishlisted = false,
  outOfStock = false,
  outOfStockLabel,
  loading = false,
  addingToCart = false,
  removing = false,
  onPress,
  onToggleWishlist,
  onAddToCart,
  onRemove,
  onQuickView,
  addToCartLabel,
  wishlistLabel,
  removeLabel,
  quickViewLabel,
  style,
}: ProductCardProps) {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();
  const { t } = useTranslation();

  if (loading) {
    return <ProductCardSkeleton style={style} />;
  }

  const hasDiscount = discountPercent !== undefined && discountPercent > 0;
  const hasVisibleRating =
    rating !== undefined && (rating > 0 || (reviewCount !== undefined && reviewCount > 0));
  const resolvedOutOfStockLabel = outOfStockLabel ?? t('components.outOfStock');
  const resolvedAddToCartLabel = addToCartLabel ?? t('components.addToCart');
  const resolvedRemoveLabel = removeLabel ?? t('components.removeItem');
  const resolvedWishlistLabel =
    wishlistLabel ??
    (wishlisted ? t('components.removeFromWishlist') : t('components.addToWishlist'));
  const resolvedQuickViewLabel = quickViewLabel ?? t('quickView.triggerLabel', { title });
  const handleQuickView = onQuickView
    ? (event: GestureResponderEvent) => {
        event.stopPropagation();
        onQuickView();
      }
    : undefined;

  if (variant === 'horizontal') {
    return (
      <View
        style={[
          styles.horizontalCard,
          {
            flexDirection: rowDirection,
            backgroundColor: theme.colors.surfaceCard,
            borderColor: theme.colors.border,
            borderWidth: theme.sizing.borderWidth,
            borderRadius: theme.radius.card,
            padding: theme.spacing.cardPaddingCompact,
            gap: theme.spacing.md,
          },
          style,
        ]}
      >
        <Pressable
          disabled={!onPress}
          onPress={onPress}
          accessibilityRole={onPress ? 'button' : undefined}
          accessibilityLabel={title}
          style={({ pressed }) => [
            styles.horizontalThumbWrapper,
            {
              width: theme.sizing.thumbnailSize.xl,
              height: theme.sizing.thumbnailSize.xl,
              borderRadius: theme.radius.sm,
              backgroundColor: theme.colors.surfaceControl,
              opacity: pressed && onPress ? 0.88 : 1,
            },
          ]}
        >
          <AppImage source={imageSource} contentFit="cover" radius="sm" style={styles.fillImage} />
          {hasDiscount ? (
            <View
              pointerEvents="none"
              style={[styles.thumbBadge, { top: theme.spacing.xs, start: theme.spacing.xs }]}
            >
              <DiscountBadge discountPercent={discountPercent} size="sm" />
            </View>
          ) : null}
          {outOfStock ? (
            <View
              pointerEvents="none"
              style={[
                StyleSheet.absoluteFill,
                styles.scrim,
                {
                  backgroundColor: theme.colors.overlay,
                  borderRadius: theme.radius.sm,
                  padding: theme.spacing.sm,
                },
              ]}
            >
              <AppBadge label={resolvedOutOfStockLabel} tone="danger" size="sm" />
            </View>
          ) : null}
        </Pressable>

        <View style={[styles.horizontalBody, { gap: theme.spacing.xs }]}>
          <View
            style={[
              styles.horizontalHeader,
              { flexDirection: rowDirection, gap: theme.spacing.xs },
            ]}
          >
            <Pressable
              disabled={!onPress}
              onPress={onPress}
              accessibilityRole={onPress ? 'button' : undefined}
              style={styles.flexOne}
            >
              <AppText variant="body" color="textPrimary" weight="semibold" numberOfLines={2}>
                {title}
              </AppText>
            </Pressable>
            {onRemove ? (
              <IconButton
                icon={Trash2}
                variant="ghost"
                size="sm"
                loading={removing}
                disabled={removing || addingToCart}
                iconColor={theme.colors.textSecondary}
                accessibilityLabel={resolvedRemoveLabel}
                onPress={onRemove}
                style={{
                  marginTop: -(theme.spacing.xs + theme.spacing.xxs),
                  marginEnd: -(theme.spacing.xs + theme.spacing.xxs),
                }}
              />
            ) : null}
          </View>

          {subtitle ? (
            <AppText variant="caption" color="textSecondary" numberOfLines={1}>
              {subtitle}
            </AppText>
          ) : null}

          {hasVisibleRating ? (
            <RatingDisplay rating={rating} reviewCount={reviewCount} size="sm" />
          ) : null}

          <PriceDisplay
            amount={price}
            originalAmount={originalPrice}
            currency={currency}
            size="sm"
          />

          {onAddToCart || handleQuickView ? (
            <View
              style={[
                styles.horizontalActions,
                {
                  flexDirection: rowDirection,
                  gap: theme.spacing.sm,
                  marginTop: theme.spacing.xs,
                },
              ]}
            >
              {onAddToCart ? (
                <AppButton
                  label={resolvedAddToCartLabel}
                  variant="secondary"
                  size="sm"
                  loading={addingToCart}
                  disabled={outOfStock || removing}
                  onPress={onAddToCart}
                />
              ) : null}
              {handleQuickView ? (
                <IconButton
                  icon={Eye}
                  variant="surface"
                  size="sm"
                  shape="circle"
                  iconColor={theme.colors.textSecondary}
                  accessibilityLabel={resolvedQuickViewLabel}
                  onPress={handleQuickView}
                />
              ) : null}
            </View>
          ) : null}
        </View>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.gridCard,
        {
          backgroundColor: theme.colors.surfaceCard,
          borderColor: theme.colors.border,
          borderWidth: theme.sizing.borderWidth,
          borderRadius: theme.radius.card,
        },
        style,
      ]}
    >
      <Pressable
        disabled={!onPress}
        onPress={onPress}
        accessibilityRole={onPress ? 'button' : undefined}
        accessibilityLabel={title}
        style={({ pressed }) => [styles.gridPressable, { opacity: pressed && onPress ? 0.9 : 1 }]}
      >
        <View
          style={[
            styles.gridMedia,
            {
              aspectRatio: theme.sizing.productImageRatio.card,
              backgroundColor: theme.colors.surfaceMedia,
              borderBottomColor: theme.colors.borderSubtle,
              borderBottomWidth: theme.sizing.borderWidth,
            },
          ]}
        >
          <AppImage source={imageSource} contentFit="cover" style={styles.fillImage} />
          {outOfStock ? (
            <View
              pointerEvents="none"
              style={[
                StyleSheet.absoluteFill,
                styles.scrim,
                { backgroundColor: theme.colors.overlay, padding: theme.spacing.sm },
              ]}
            >
              <AppBadge label={resolvedOutOfStockLabel} tone="danger" size="sm" />
            </View>
          ) : null}
        </View>

        <View
          style={[
            styles.gridBody,
            {
              padding: theme.spacing.cardPaddingCompact,
              gap: theme.spacing.xs,
            },
          ]}
        >
          <View style={{ gap: theme.spacing.xxs }}>
            <AppText variant="bodyMedium" color="textPrimary" numberOfLines={2}>
              {title}
            </AppText>

            {hasVisibleRating ? (
              <RatingDisplay rating={rating} reviewCount={reviewCount} size="sm" />
            ) : null}

            {subtitle ? (
              <AppText variant="caption" color="textSecondary" numberOfLines={1}>
                {subtitle}
              </AppText>
            ) : null}
          </View>

          <PriceDisplay
            amount={price}
            originalAmount={originalPrice}
            currency={currency}
            size="sm"
            compact
            style={{ marginTop: theme.spacing.xs }}
          />
        </View>
      </Pressable>

      {hasDiscount ? (
        <View
          pointerEvents="none"
          style={[styles.gridBadge, { top: theme.spacing.sm, start: theme.spacing.sm }]}
        >
          <DiscountBadge discountPercent={discountPercent} size="sm" />
        </View>
      ) : null}

      {onToggleWishlist ? (
        <View
          pointerEvents="box-none"
          style={[
            styles.gridTopEndAction,
            {
              top: theme.spacing.sm,
              end: theme.spacing.sm,
            },
          ]}
        >
          <IconButton
            icon={Heart}
            variant="overlay"
            size="sm"
            shape="circle"
            active={wishlisted}
            accessibilityLabel={resolvedWishlistLabel}
            onPress={onToggleWishlist}
          />
        </View>
      ) : null}

      {handleQuickView ? (
        <View
          pointerEvents="box-none"
          style={[
            styles.gridBottomEndAction,
            {
              top: 0,
              end: 0,
              start: 0,
              aspectRatio: theme.sizing.productImageRatio.card,
              padding: theme.spacing.sm,
            },
          ]}
        >
          <IconButton
            icon={Eye}
            variant="overlay"
            size="sm"
            shape="circle"
            accessibilityLabel={resolvedQuickViewLabel}
            onPress={handleQuickView}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flexOne: {
    flex: 1,
  },
  fillImage: {
    width: '100%',
    height: '100%',
  },
  scrim: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridCard: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  gridPressable: {
    flex: 1,
  },
  gridMedia: {
    width: '100%',
    overflow: 'hidden',
  },
  gridBadge: {
    position: 'absolute',
  },
  gridTopEndAction: {
    position: 'absolute',
  },
  gridBottomEndAction: {
    position: 'absolute',
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
  },
  gridBody: {
    flex: 1,
    justifyContent: 'space-between',
  },
  horizontalCard: {
    width: '100%',
    alignItems: 'flex-start',
  },
  horizontalThumbWrapper: {
    position: 'relative',
    overflow: 'hidden',
    flexShrink: 0,
  },
  thumbBadge: {
    position: 'absolute',
  },
  horizontalBody: {
    flex: 1,
  },
  horizontalHeader: {
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  horizontalActions: {
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
});
