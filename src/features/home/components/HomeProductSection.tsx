import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { ProductCard } from '@/components/commerce/ProductCard';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { ProductCardSkeleton } from '@/components/feedback/Skeleton';
import { SectionHeader } from '@/components/layout/SectionHeader';
import { getEffectivePrice, type ProductListItemDto } from '@/features/products';
import { useAppTheme } from '@/hooks/useAppTheme';

import { HOME_LAYOUT } from '../constants';

const PRODUCT_SHIMMER_INDICES = [0, 1];

export interface HomeProductSectionProps {
  title: string;
  actionLabel: string;
  onActionPress: () => void;
  products: readonly ProductListItemDto[];
  isPending: boolean;
  isError: boolean;
  error?: unknown;
  onRetry: () => void;
  retryLabel: string;
  errorTitle: string;
  emptyLabel: string;
  outOfStockLabel: string;
  addToWishlistLabel: string;
  removeFromWishlistLabel: string;
  getQuickViewLabel: (title: string) => string;
  wishlistIds: ReadonlySet<string>;
  onProductPress: (productId: string) => void;
  onToggleWishlist: (product: ProductListItemDto) => void;
  onQuickView: (product: ProductListItemDto) => void;
}

export function HomeProductSection({
  title,
  actionLabel,
  onActionPress,
  products,
  isPending,
  isError,
  error,
  onRetry,
  retryLabel,
  errorTitle,
  emptyLabel,
  outOfStockLabel,
  addToWishlistLabel,
  removeFromWishlistLabel,
  getQuickViewLabel,
  wishlistIds,
  onProductPress,
  onToggleWishlist,
  onQuickView,
}: HomeProductSectionProps) {
  const { theme } = useAppTheme();

  const sectionPaddingStyle = { paddingHorizontal: theme.spacing.screenPadding };
  const horizontalListStyle = {
    paddingHorizontal: theme.spacing.screenPadding,
    gap: theme.spacing.md,
    alignItems: 'stretch' as const,
  };

  return (
    <View style={{ gap: theme.spacing.md }}>
      <SectionHeader
        size="lg"
        title={title}
        actionLabel={actionLabel}
        onActionPress={onActionPress}
        style={sectionPaddingStyle}
      />

      {isPending ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={horizontalListStyle}
        >
          {PRODUCT_SHIMMER_INDICES.map((item) => (
            <ProductCardSkeleton key={item} style={styles.productCard} />
          ))}
        </ScrollView>
      ) : isError ? (
        <View style={sectionPaddingStyle}>
          <ErrorState
            compact
            error={error}
            title={errorTitle}
            onRetry={onRetry}
            retryLabel={retryLabel}
          />
        </View>
      ) : products.length === 0 ? (
        <View style={sectionPaddingStyle}>
          <EmptyState compact layout="card" title={emptyLabel} />
        </View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={horizontalListStyle}
        >
          {products.map((product) => {
            const { currentPrice, originalPrice, discountPercent } = getEffectivePrice(product);
            const isWishlisted = wishlistIds.has(product._id);
            return (
              <ProductCard
                key={product._id}
                variant="grid"
                title={product.title}
                imageSource={product.imageCover ? { uri: product.imageCover } : undefined}
                price={currentPrice}
                originalPrice={originalPrice}
                discountPercent={discountPercent}
                rating={product.ratingsAverage}
                reviewCount={product.ratingsQuantity}
                wishlisted={isWishlisted}
                outOfStock={product.quantity <= 0}
                outOfStockLabel={outOfStockLabel}
                wishlistLabel={isWishlisted ? removeFromWishlistLabel : addToWishlistLabel}
                quickViewLabel={getQuickViewLabel(product.title)}
                onToggleWishlist={() => onToggleWishlist(product)}
                onQuickView={() => onQuickView(product)}
                onPress={() => onProductPress(product._id)}
                style={styles.productCard}
              />
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  productCard: {
    width: HOME_LAYOUT.PRODUCT_CARD_WIDTH,
  },
});
