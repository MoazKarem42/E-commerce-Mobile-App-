import React from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { BrandCard } from '@/components/commerce/BrandCard';
import { CategoryCard } from '@/components/commerce/CategoryCard';
import { CouponCard } from '@/components/commerce/CouponCard';
import { ProductCard } from '@/components/commerce/ProductCard';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { ProductCardSkeleton, Skeleton } from '@/components/feedback/Skeleton';
import { SearchInput } from '@/components/forms/SearchInput';
import { AppHeader } from '@/components/layout/AppHeader';
import { SectionHeader } from '@/components/layout/SectionHeader';
import { resolveCategoryIcon } from '@/features/categories';
import { getEffectivePrice } from '@/features/products';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { HOME_LAYOUT, HOME_LIMITS } from '../constants';
import { useHomeScreen } from '../hooks';
import { HomeSkeleton } from './HomeSkeleton';
import { JournalArticleCard } from './JournalArticleCard';

const CATEGORY_SHIMMER_INDICES = [0, 1, 2, 3];
const PRODUCT_SHIMMER_INDICES = [0, 1];
const BRAND_SHIMMER_INDICES = Array.from({ length: HOME_LIMITS.BRAND_COLUMNS }, (_, idx) => idx);

export function HomeScreen() {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();
  const { t } = useTranslation();

  const home = useHomeScreen();

  const sectionPaddingStyle = { paddingHorizontal: theme.spacing.screenPadding };
  const horizontalListStyle = {
    paddingHorizontal: theme.spacing.screenPadding,
    gap: theme.spacing.md,
  };

  return (
    <ScreenContainer scroll={false} padded={false} backgroundVariant="secondary">
      <AppHeader
        greeting={home.greeting}
        brandName={t('app.name')}
        languageLabel={t('auth.languageToggle')}
        onToggleLanguage={home.handleToggleLanguage}
        onNotificationPress={home.handleNotificationPress}
        notificationBadge={t('home.notificationsSoon')}
      />

      <ScrollView
        style={styles.flex}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: theme.spacing.lg,
            paddingBottom: theme.spacing.xxxl,
            gap: theme.spacing.section,
          },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={home.isRefreshing}
            onRefresh={() => void home.handleRefresh()}
            tintColor={theme.colors.accent}
            colors={[theme.colors.accent]}
          />
        }
      >
        {home.isInitialLoading ? (
          <HomeSkeleton />
        ) : home.allCoreFailed ? (
          <View style={sectionPaddingStyle}>
            <ErrorState
              error={home.productsErrorObj ?? home.categoriesErrorObj ?? home.brandsErrorObj}
              title={t('home.sectionError')}
              onRetry={home.handleRetryAll}
              retryLabel={t('common.retry')}
            />
          </View>
        ) : (
          <>
            <View style={sectionPaddingStyle}>
              <SearchInput
                value={home.searchQuery}
                onChangeText={home.setSearchQuery}
                onSubmitEditing={home.handleSearchSubmit}
                placeholder={t('home.searchPlaceholder')}
                returnKeyType="search"
                accessibilityLabel={t('home.a11y.search')}
                clearAccessibilityLabel={t('common.clear')}
              />
            </View>

            <View style={{ gap: theme.spacing.md }}>
              <SectionHeader
                size="lg"
                title={t('home.categoriesTitle')}
                actionLabel={t('common.seeAll')}
                onActionPress={home.handleSeeAllCategories}
                style={sectionPaddingStyle}
              />

              {home.categoriesPending ? (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={horizontalListStyle}
                >
                  {CATEGORY_SHIMMER_INDICES.map((item) => (
                    <Skeleton
                      key={item}
                      width={HOME_LAYOUT.CATEGORY_TILE_WIDTH}
                      height={HOME_LAYOUT.CATEGORY_TILE_HEIGHT}
                      radius="card"
                    />
                  ))}
                </ScrollView>
              ) : home.categoriesError ? (
                <View style={sectionPaddingStyle}>
                  <ErrorState
                    compact
                    error={home.categoriesErrorObj}
                    title={t('home.sectionError')}
                    onRetry={home.handleRetryCategories}
                    retryLabel={t('common.retry')}
                  />
                </View>
              ) : (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={horizontalListStyle}
                >
                  {home.categories.map((category) => (
                    <CategoryCard
                      key={category._id}
                      variant="tile"
                      title={category.name}
                      icon={resolveCategoryIcon(category.slug || category.name)}
                      imageSource={category.image ? { uri: category.image } : undefined}
                      onPress={() => home.handleCategoryPress(category)}
                    />
                  ))}
                </ScrollView>
              )}
            </View>

            <View style={{ gap: theme.spacing.md }}>
              <SectionHeader
                size="lg"
                title={t('home.featuredTitle')}
                actionLabel={t('common.seeAll')}
                onActionPress={home.handleSeeAllProducts}
                style={sectionPaddingStyle}
              />

              {home.productsPending ? (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={horizontalListStyle}
                >
                  {PRODUCT_SHIMMER_INDICES.map((item) => (
                    <ProductCardSkeleton key={item} style={styles.productCard} />
                  ))}
                </ScrollView>
              ) : home.productsError ? (
                <View style={sectionPaddingStyle}>
                  <ErrorState
                    compact
                    error={home.productsErrorObj}
                    title={t('home.sectionError')}
                    onRetry={home.handleRetryProducts}
                    retryLabel={t('common.retry')}
                  />
                </View>
              ) : home.products.length === 0 ? (
                <View style={sectionPaddingStyle}>
                  <EmptyState compact layout="card" title={t('home.emptyProducts')} />
                </View>
              ) : (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={horizontalListStyle}
                >
                  {home.products.map((product) => {
                    const { currentPrice, originalPrice, discountPercent } =
                      getEffectivePrice(product);
                    const isWishlisted = home.wishlistIds.has(product._id);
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
                        outOfStockLabel={t('common.outOfStock')}
                        wishlistLabel={
                          isWishlisted ? t('common.removeFromWishlist') : t('common.addToWishlist')
                        }
                        onToggleWishlist={() => home.handleToggleWishlist(product)}
                        onPress={() => home.handleProductPress(product._id)}
                        style={styles.productCard}
                      />
                    );
                  })}
                </ScrollView>
              )}
            </View>

            <View style={{ gap: theme.spacing.md }}>
              <SectionHeader
                size="lg"
                title={t('home.brandsTitle')}
                actionLabel={t('common.seeAll')}
                onActionPress={home.handleSeeAllBrands}
                style={sectionPaddingStyle}
              />

              {home.brandsPending ? (
                <View
                  style={[
                    styles.brandRow,
                    sectionPaddingStyle,
                    { flexDirection: rowDirection, gap: theme.spacing.sm },
                  ]}
                >
                  {BRAND_SHIMMER_INDICES.map((item) => (
                    <View key={item} style={styles.brandCell}>
                      <Skeleton width="100%" height={HOME_LAYOUT.BRAND_TILE_HEIGHT} radius="card" />
                    </View>
                  ))}
                </View>
              ) : home.brandsError ? (
                <View style={sectionPaddingStyle}>
                  <ErrorState
                    compact
                    error={home.brandsErrorObj}
                    title={t('home.sectionError')}
                    onRetry={home.handleRetryBrands}
                    retryLabel={t('common.retry')}
                  />
                </View>
              ) : (
                <View style={[sectionPaddingStyle, { gap: theme.spacing.sm }]}>
                  {home.brandRows.map((row, rowIndex) => {
                    const fillerCount = HOME_LIMITS.BRAND_COLUMNS - row.length;
                    return (
                      <View
                        key={`brand-row-${rowIndex}`}
                        style={[
                          styles.brandRow,
                          { flexDirection: rowDirection, gap: theme.spacing.sm },
                        ]}
                      >
                        {row.map((brand) => (
                          <View key={brand._id} style={styles.brandCell}>
                            <BrandCard
                              variant="text"
                              name={brand.name}
                              onPress={() => home.handleBrandPress(brand)}
                            />
                          </View>
                        ))}
                        {Array.from({ length: fillerCount }, (_, fillerIndex) => (
                          <View
                            key={`filler-${rowIndex}-${fillerIndex}`}
                            style={styles.brandCell}
                          />
                        ))}
                      </View>
                    );
                  })}
                </View>
              )}
            </View>

            {home.coupons.length > 0 ? (
              <View style={[sectionPaddingStyle, { gap: theme.spacing.md }]}>
                <SectionHeader
                  size="lg"
                  title={t('home.couponsTitle')}
                  actionLabel={t('home.couponsViewAll')}
                  onActionPress={home.handleSeeAllCoupons}
                />
                <View style={{ gap: theme.spacing.sm }}>
                  {home.coupons.map((coupon) => {
                    const discountLabel = t('home.couponDiscount', { percent: coupon.discount });
                    const validUntil = t('home.couponValidUntil', {
                      date: home.formatDate(coupon.expire),
                    });
                    return (
                      <CouponCard
                        key={coupon._id}
                        variant="compact"
                        code={coupon.name}
                        discountLabel={discountLabel}
                        description={`${discountLabel} · ${validUntil}`}
                        expiresSoon={home.isCouponExpiringSoon(coupon.expire)}
                        expiresSoonLabel={t('home.couponExpiresSoon')}
                        state={home.copiedCouponId === coupon._id ? 'copied' : 'default'}
                        copyLabel={t('common.copy')}
                        copiedLabel={t('common.copied')}
                        onCopy={() => home.handleCopyCoupon(coupon)}
                      />
                    );
                  })}
                </View>
              </View>
            ) : null}

            {home.blogs.length > 0 ? (
              <View style={[sectionPaddingStyle, { gap: theme.spacing.md }]}>
                <SectionHeader
                  size="lg"
                  title={t('home.journalTitle')}
                  actionLabel={t('home.journalAllPosts')}
                  onActionPress={home.handleJournalPress}
                />
                <View style={{ gap: theme.spacing.md }}>
                  {home.blogs.map((blog) => (
                    <JournalArticleCard
                      key={blog._id}
                      title={blog.title}
                      category={blog.category}
                      authorName={blog.author.name}
                      formattedDate={home.formatDate(blog.createdAt)}
                      imageUri={blog.image}
                      onPress={home.handleJournalPress}
                    />
                  ))}
                </View>
              </View>
            ) : null}
          </>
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
  productCard: {
    width: HOME_LAYOUT.PRODUCT_CARD_WIDTH,
  },
  brandRow: {
    width: '100%',
  },
  brandCell: {
    flex: 1,
  },
});
