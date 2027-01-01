import { ChevronRight, Heart, PackageX, ShoppingBag } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { ColorSelector } from '@/components/commerce/ColorSelector';
import { PriceDisplay } from '@/components/commerce/PriceDisplay';
import { ProductCard } from '@/components/commerce/ProductCard';
import { QuantityStepper } from '@/components/commerce/QuantityStepper';
import { RatingDisplay } from '@/components/commerce/RatingDisplay';
import { ReviewCard } from '@/components/commerce/ReviewCard';
import { StockIndicator } from '@/components/commerce/StockIndicator';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Skeleton } from '@/components/feedback/Skeleton';
import { ListGroup } from '@/components/layout/ListGroup';
import { ListRow } from '@/components/layout/ListRow';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { SectionHeader } from '@/components/layout/SectionHeader';
import { StickyActionBar } from '@/components/layout/StickyActionBar';
import { AppBadge } from '@/components/ui/AppBadge';
import { AppButton } from '@/components/ui/AppButton';
import { AppDivider } from '@/components/ui/AppDivider';
import { AppText } from '@/components/ui/AppText';
import { IconButton } from '@/components/ui/IconButton';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { ScreenContainer } from '@/layouts/ScreenContainer';
import { formatCurrency } from '@/utils/format';

import { PRODUCTS_DEFAULTS } from '../constants';
import { useProductDetailsScreen } from '../hooks/useProductDetailsScreen';
import { getEffectivePrice, resolveColorHex } from '../services';
import { ProductDetailSkeleton } from './ProductDetailSkeleton';
import { ProductGallery } from './ProductGallery';

export function ProductDetailsScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const { language, iconMirrorStyle } = useDirection();

  const {
    product,
    galleryImages,
    brandName,
    categoryName,
    subCategoryName,
    priceInfo,
    outOfStock,
    isLowStock,
    maxQuantity,
    selectedColor,
    quantity,
    isDescriptionExpanded,
    formattedReviews,
    isReviewsLoading,
    relatedProducts,
    wishlistIds,
    isWishlisted,
    isAddingToCart,
    isRefreshing,
    isInitialLoading,
    isNotFound,
    isErrorState,
    errorMessage,
    handlers,
  } = useProductDetailsScreen();

  const header = (
    <ScreenHeader
      variant="stack"
      title={t('productDetails.headerTitle')}
      showBack
      onBackPress={handlers.handleBack}
      rightSlot={
        <IconButton
          icon={Heart}
          variant="surface"
          size="md"
          shape="circle"
          active={isWishlisted}
          iconColor={isWishlisted ? theme.colors.accentBrand : undefined}
          accessibilityLabel={
            isWishlisted ? t('common.removeFromWishlist') : t('common.addToWishlist')
          }
          onPress={handlers.handleToggleWishlist}
        />
      }
    />
  );

  if (isInitialLoading) {
    return (
      <ScreenContainer
        scroll={false}
        padded={false}
        backgroundVariant="primary"
        stickyFooter={
          <StickyActionBar>
            <Skeleton width="100%" height={theme.sizing.buttonHeight.lg} radius="button" />
          </StickyActionBar>
        }
      >
        {header}
        <ProductDetailSkeleton />
      </ScreenContainer>
    );
  }

  if (isNotFound) {
    return (
      <ScreenContainer scroll={false} padded={false} backgroundVariant="primary">
        {header}
        <View style={[styles.centeredState, { paddingHorizontal: theme.spacing.screenPadding }]}>
          <EmptyState
            icon={PackageX}
            title={t('productDetails.notFoundTitle')}
            description={t('productDetails.notFoundSubtitle')}
            actionLabel={t('common.back')}
            onAction={handlers.handleBack}
          />
        </View>
      </ScreenContainer>
    );
  }

  if (isErrorState || !product) {
    return (
      <ScreenContainer scroll={false} padded={false} backgroundVariant="primary">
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
            title={t('productDetails.errorTitle')}
            description={errorMessage}
            onRetry={handlers.handleRetry}
          />
        </View>
      </ScreenContainer>
    );
  }

  const descriptionText = product.description?.trim() ?? '';
  const shouldTruncateDescription =
    descriptionText.length > PRODUCTS_DEFAULTS.DESCRIPTION_COLLAPSE_LENGTH;

  const availabilityLabel = outOfStock
    ? t('common.outOfStock')
    : isLowStock
      ? t('productDetails.lowStockCount', { count: product.quantity })
      : t('common.inStock');

  const colorOptions = (product.availableColors ?? []).map((color) => ({
    id: color,
    label: color,
    colorHex: resolveColorHex(color),
  }));

  const ctaLabel = outOfStock
    ? t('productDetails.outOfStockCta')
    : t('productDetails.addToCartCta', {
        price: formatCurrency(priceInfo.currentPrice * quantity, 'EGP', language),
      });

  const stickyFooter = (
    <StickyActionBar>
      <AppButton
        variant="primary"
        size="lg"
        fullWidth
        loading={isAddingToCart}
        disabled={outOfStock || isAddingToCart}
        label={ctaLabel}
        startIcon={
          <ShoppingBag
            size={theme.sizing.iconSize.md}
            color={theme.colors.accentForeground}
            strokeWidth={2}
          />
        }
        onPress={handlers.handleAddToCart}
      />
    </StickyActionBar>
  );

  return (
    <ScreenContainer
      scroll={false}
      padded={false}
      backgroundVariant="primary"
      edges={['top', 'left', 'right']}
      stickyFooter={stickyFooter}
    >
      {header}

      <ScrollView
        style={styles.flexOne}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: theme.spacing.xxxl }}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handlers.handleRefresh}
            tintColor={theme.colors.accentBrand}
            colors={[theme.colors.accentBrand]}
          />
        }
      >
        <ProductGallery
          images={galleryImages}
          discountPercent={priceInfo.discountPercent}
          productTitle={product.title}
        />

        <View
          style={{
            paddingHorizontal: theme.spacing.screenPadding,
            paddingTop: theme.spacing.lg,
            gap: theme.spacing.lg,
          }}
        >
          <View style={[styles.spaceBetween, { gap: theme.spacing.sm }]}>
            <View style={[styles.tagRow, { gap: theme.spacing.sm }]}>
              {brandName ? (
                <AppBadge label={brandName} tone="neutral" shape="tag" size="sm" />
              ) : null}
              {categoryName ? (
                <AppText variant="bodySmall" color="textSecondary" numberOfLines={1}>
                  {categoryName}
                </AppText>
              ) : null}
            </View>

            <StockIndicator
              status={outOfStock ? 'outOfStock' : isLowStock ? 'lowStock' : 'inStock'}
              count={isLowStock ? product.quantity : undefined}
              label={availabilityLabel}
            />
          </View>

          <View style={{ gap: theme.spacing.sm }}>
            <AppText variant="display" color="textPrimary">
              {product.title}
            </AppText>

            {product.ratingsAverage !== undefined ? (
              <Pressable
                accessibilityRole="button"
                hitSlop={theme.sizing.hitSlop.sm}
                onPress={handlers.handleSeeAllReviews}
                style={({ pressed }) => [
                  styles.ratingLink,
                  {
                    minHeight: theme.sizing.minTouchTarget,
                    gap: theme.spacing.xs,
                    opacity: pressed ? 0.72 : 1,
                  },
                ]}
              >
                <RatingDisplay
                  rating={product.ratingsAverage}
                  reviewLabel={t('productDetails.reviewsSummary', {
                    count: product.ratingsQuantity ?? 0,
                  })}
                  size="md"
                />
                <View style={iconMirrorStyle}>
                  <ChevronRight size={theme.sizing.iconSize.sm} color={theme.colors.textMuted} />
                </View>
              </Pressable>
            ) : null}
          </View>

          <PriceDisplay
            amount={priceInfo.currentPrice}
            originalAmount={priceInfo.originalPrice}
            currency="EGP"
            size="lg"
          />

          {colorOptions.length > 0 ? (
            <>
              <AppDivider />
              <ColorSelector
                title={t('productDetails.colorTitle')}
                options={colorOptions}
                selectedId={selectedColor}
                onSelect={handlers.handleSelectColor}
              />
            </>
          ) : null}

          <AppDivider />

          <View style={{ gap: theme.spacing.xs }}>
            <View style={[styles.spaceBetween, { gap: theme.spacing.md }]}>
              <AppText variant="title" color="textPrimary">
                {t('productDetails.quantityTitle')}
              </AppText>
              <QuantityStepper
                value={quantity}
                min={1}
                max={maxQuantity}
                disabled={outOfStock}
                size="md"
                decrementLabel={t('common.decreaseQuantity')}
                incrementLabel={t('common.increaseQuantity')}
                onChange={handlers.handleQuantityChange}
              />
            </View>

            {!outOfStock && quantity >= product.quantity ? (
              <AppText variant="caption" color="warningForeground">
                {t('productDetails.maxStockReached', { count: product.quantity })}
              </AppText>
            ) : null}
          </View>

          {descriptionText ? (
            <>
              <AppDivider />
              <View style={{ gap: theme.spacing.sm }}>
                <AppText variant="title" color="textPrimary">
                  {t('productDetails.descriptionTitle')}
                </AppText>
                <AppText
                  variant="body"
                  color="textSecondary"
                  numberOfLines={
                    shouldTruncateDescription && !isDescriptionExpanded ? 4 : undefined
                  }
                >
                  {descriptionText}
                </AppText>
                {shouldTruncateDescription ? (
                  <Pressable
                    accessibilityRole="button"
                    hitSlop={theme.sizing.hitSlop.lg}
                    onPress={handlers.handleToggleDescription}
                    style={[
                      styles.readMoreButton,
                      { minHeight: theme.sizing.minTouchTarget, justifyContent: 'center' },
                    ]}
                  >
                    <AppText variant="label" color="accentText">
                      {isDescriptionExpanded
                        ? t('productDetails.readLess')
                        : t('productDetails.readMore')}
                    </AppText>
                  </Pressable>
                ) : null}
              </View>
            </>
          ) : null}

          <ListGroup title={t('productDetails.specificationsTitle')}>
            {brandName ? (
              <ListRow variant="keyValue" title={t('productDetails.specBrand')} value={brandName} />
            ) : null}
            {categoryName ? (
              <ListRow
                variant="keyValue"
                title={t('productDetails.specCategory')}
                value={categoryName}
              />
            ) : null}
            {subCategoryName ? (
              <ListRow
                variant="keyValue"
                title={t('productDetails.specSubCategory')}
                value={subCategoryName}
              />
            ) : null}
            <ListRow
              variant="keyValue"
              title={t('productDetails.specAvailability')}
              value={availabilityLabel}
              valueTone={outOfStock ? 'error' : isLowStock ? 'default' : 'success'}
            />
            {(product.availableColors ?? []).length > 0 ? (
              <ListRow
                variant="keyValue"
                title={t('productDetails.specColors')}
                value={(product.availableColors ?? []).join(', ')}
              />
            ) : null}
          </ListGroup>

          <AppDivider />

          <View style={{ gap: theme.spacing.md }}>
            <SectionHeader
              title={t('productDetails.reviewsTitle', {
                count: product.ratingsQuantity ?? formattedReviews.length,
              })}
              size="sm"
              actionLabel={
                formattedReviews.length > 0 ? t('common.seeAll') : t('reviews.writeReview')
              }
              onActionPress={handlers.handleSeeAllReviews}
            />

            {isReviewsLoading ? (
              <Skeleton width="100%" height={112} radius="card" />
            ) : formattedReviews.length > 0 ? (
              <View style={{ gap: theme.spacing.sm }}>
                {formattedReviews.map((review) => (
                  <ReviewCard
                    key={review.id}
                    authorName={review.authorName}
                    date={review.date}
                    rating={review.rating}
                    body={review.body}
                    editable={false}
                  />
                ))}
              </View>
            ) : (
              <AppText variant="bodySmall" color="textMuted">
                {t('productDetails.reviewsEmpty')}
              </AppText>
            )}
          </View>
        </View>

        {relatedProducts.length > 0 ? (
          <View style={{ paddingTop: theme.spacing.lg, gap: theme.spacing.md }}>
            <AppDivider />
            <View style={{ paddingHorizontal: theme.spacing.screenPadding }}>
              <SectionHeader title={t('productDetails.relatedTitle')} size="sm" />
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{
                paddingHorizontal: theme.spacing.screenPadding,
                gap: theme.spacing.listGap,
              }}
            >
              {relatedProducts.map((related) => {
                const relatedPrice = getEffectivePrice(related);
                const isRelatedWishlisted = wishlistIds.has(related._id);
                return (
                  <ProductCard
                    key={related._id}
                    variant="grid"
                    title={related.title}
                    imageSource={related.imageCover ? { uri: related.imageCover } : undefined}
                    price={relatedPrice.currentPrice}
                    originalPrice={relatedPrice.originalPrice}
                    discountPercent={relatedPrice.discountPercent}
                    rating={related.ratingsAverage}
                    reviewCount={related.ratingsQuantity}
                    wishlisted={isRelatedWishlisted}
                    outOfStock={related.quantity <= 0}
                    outOfStockLabel={t('common.outOfStock')}
                    wishlistLabel={
                      isRelatedWishlisted
                        ? t('common.removeFromWishlist')
                        : t('common.addToWishlist')
                    }
                    quickViewLabel={t('quickView.triggerLabel', { title: related.title })}
                    onToggleWishlist={() => handlers.handleToggleRelatedWishlist(related)}
                    onQuickView={() => handlers.handleQuickViewRelatedProduct(related)}
                    onPress={() => handlers.handleRelatedProductPress(related._id)}
                    style={{ width: PRODUCTS_DEFAULTS.RELATED_CARD_WIDTH }}
                  />
                );
              })}
            </ScrollView>
          </View>
        ) : null}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flexOne: {
    flex: 1,
  },
  centeredState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stateContainer: {
    flex: 1,
  },
  spaceBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tagRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  readMoreButton: {
    alignSelf: 'flex-start',
  },
  ratingLink: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
});
