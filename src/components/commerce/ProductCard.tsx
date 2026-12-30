import type { ImageSource } from 'expo-image';
import { Heart, Trash2 } from 'lucide-react-native';
import React from 'react';
import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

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
  addToCartLabel?: string;
  wishlistLabel?: string;
  removeLabel?: string;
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
  outOfStockLabel = 'Out of stock',
  loading = false,
  addingToCart = false,
  removing = false,
  onPress,
  onToggleWishlist,
  onAddToCart,
  onRemove,
  addToCartLabel = 'Add to cart',
  wishlistLabel,
  removeLabel = 'Remove item',
  style,
}: ProductCardProps) {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();

  if (loading) {
    return <ProductCardSkeleton style={style} />;
  }

  const hasDiscount = discountPercent !== undefined && discountPercent > 0;
  const resolvedWishlistLabel =
    wishlistLabel ?? (wishlisted ? `Remove ${title} from wishlist` : `Add ${title} to wishlist`);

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
            <View pointerEvents="none" style={styles.thumbBadge}>
              <DiscountBadge discountPercent={discountPercent} size="sm" />
            </View>
          ) : null}
          {outOfStock ? (
            <View
              pointerEvents="none"
              style={[
                StyleSheet.absoluteFill,
                styles.scrim,
                { backgroundColor: theme.colors.overlay, borderRadius: theme.radius.sm },
              ]}
            >
              <AppBadge label={outOfStockLabel} tone="danger" size="sm" />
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
                accessibilityLabel={removeLabel}
                onPress={onRemove}
                style={styles.inlineIconButton}
              />
            ) : null}
          </View>

          {subtitle ? (
            <AppText variant="caption" color="textSecondary" numberOfLines={1}>
              {subtitle}
            </AppText>
          ) : null}

          {rating !== undefined ? (
            <RatingDisplay rating={rating} reviewCount={reviewCount} size="sm" />
          ) : null}

          <PriceDisplay
            amount={price}
            originalAmount={originalPrice}
            currency={currency}
            size="sm"
          />

          {onAddToCart ? (
            <AppButton
              label={addToCartLabel}
              variant="secondary"
              size="sm"
              loading={addingToCart}
              disabled={outOfStock || removing}
              onPress={onAddToCart}
              style={styles.horizontalAction}
            />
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
              backgroundColor: theme.colors.surfaceControl,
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
                { backgroundColor: theme.colors.overlay },
              ]}
            >
              <AppBadge label={outOfStockLabel} tone="danger" size="sm" />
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
          <AppText variant="body" color="textPrimary" weight="semibold" numberOfLines={2}>
            {title}
          </AppText>

          {rating !== undefined ? (
            <RatingDisplay rating={rating} reviewCount={reviewCount} size="sm" />
          ) : null}

          {subtitle ? (
            <AppText variant="caption" color="textSecondary" numberOfLines={1}>
              {subtitle}
            </AppText>
          ) : null}

          <PriceDisplay
            amount={price}
            originalAmount={originalPrice}
            currency={currency}
            size="sm"
            compact
            style={styles.gridPrice}
          />
        </View>
      </Pressable>

      {hasDiscount ? (
        <View pointerEvents="none" style={styles.gridBadge}>
          <DiscountBadge discountPercent={discountPercent} size="sm" />
        </View>
      ) : null}

      {onToggleWishlist ? (
        <View style={styles.gridWishlist}>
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
    padding: 8,
  },
  gridCard: {
    position: 'relative',
    overflow: 'hidden',
  },
  gridPressable: {
    flex: 1,
  },
  gridMedia: {
    width: '100%',
    height: 168,
    overflow: 'hidden',
  },
  gridBadge: {
    position: 'absolute',
    top: 8,
    start: 8,
  },
  gridWishlist: {
    position: 'absolute',
    top: 8,
    end: 8,
  },
  gridBody: {
    flex: 1,
  },
  gridPrice: {
    marginTop: 2,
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
    top: 4,
    start: 4,
  },
  horizontalBody: {
    flex: 1,
  },
  horizontalHeader: {
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  inlineIconButton: {
    marginTop: -6,
    marginEnd: -6,
  },
  horizontalAction: {
    alignSelf: 'flex-start',
    marginTop: 4,
  },
});
