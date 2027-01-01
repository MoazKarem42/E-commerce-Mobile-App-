import { LogIn } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { BrandCard } from '@/components/commerce/BrandCard';
import { CategoryCard } from '@/components/commerce/CategoryCard';
import { CouponCard } from '@/components/commerce/CouponCard';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Skeleton } from '@/components/feedback/Skeleton';
import { SearchInput } from '@/components/forms/SearchInput';
import { AppHeader } from '@/components/layout/AppHeader';
import { SectionHeader } from '@/components/layout/SectionHeader';
import { resolveCategoryIcon } from '@/features/categories';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { HOME_LAYOUT, HOME_LIMITS } from '../constants';
import { useHomeScreen } from '../hooks';
import { HomeJournalSection } from './HomeJournalSection';
import { HomeProductSection } from './HomeProductSection';
import { HomePromoBanner } from './HomePromoBanner';
import { HomeReviewsSection } from './HomeReviewsSection';
import { HomeSkeleton } from './HomeSkeleton';

const CATEGORY_SHIMMER_INDICES = [0, 1, 2, 3];
const BRAND_SHIMMER_INDICES = Array.from({ length: HOME_LIMITS.BRAND_COLUMNS }, (_, idx) => idx);

export function HomeScreen() {
  const { theme } = useAppTheme();
  const { rowDirection, iconMirrorStyle } = useDirection();
  const { t } = useTranslation();

  const home = useHomeScreen();

  const sectionPaddingStyle = { paddingHorizontal: theme.spacing.screenPadding };
  const horizontalListStyle = {
    paddingHorizontal: theme.spacing.screenPadding,
    gap: theme.spacing.md,
  };

  const sharedProductSectionProps = {
    actionLabel: t('common.seeAll'),
    onActionPress: home.handleSeeAllProducts,
    isPending: home.productsPending,
    isError: home.productsError,
    error: home.productsErrorObj,
    onRetry: home.handleRetryProducts,
    retryLabel: t('common.retry'),
    errorTitle: t('home.sectionError'),
    emptyLabel: t('home.emptyProducts'),
    outOfStockLabel: t('common.outOfStock'),
    addToWishlistLabel: t('common.addToWishlist'),
    removeFromWishlistLabel: t('common.removeFromWishlist'),
    getQuickViewLabel: (title: string) => t('quickView.triggerLabel', { title }),
    wishlistIds: home.wishlistIds,
    onProductPress: home.handleProductPress,
    onToggleWishlist: home.handleToggleWishlist,
    onQuickView: home.handleQuickViewProduct,
  };

  const spotlightEyebrow = home.spotlightCategory
    ? `${t('home.spotlightBannerOverline')} · ${home.spotlightCategory.name}`
    : t('home.spotlightBannerOverline');

  return (
    <ScreenContainer scroll={false} padded={false} backgroundVariant="primary">
      <AppHeader
        greeting={home.greeting}
        brandName={t('app.name')}
        languageLabel={t('auth.languageToggle')}
        onToggleLanguage={home.handleToggleLanguage}
        rightSlot={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('home.a11y.login')}
            hitSlop={theme.sizing.hitSlop.sm}
            onPress={home.handleLoginPress}
            style={({ pressed }) => [
              styles.headerIconButton,
              {
                backgroundColor: theme.colors.surfaceControl,
                borderColor: theme.colors.border,
                borderWidth: theme.sizing.borderWidth,
                borderRadius: theme.radius.pill,
                opacity: pressed ? 0.78 : 1,
              },
            ]}
          >
            <View style={iconMirrorStyle}>
              <LogIn size={theme.sizing.iconSize.md} color={theme.colors.textPrimary} />
            </View>
          </Pressable>
        }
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

            <HomeProductSection
              title={t('home.featuredTitle')}
              products={home.featuredProducts}
              {...sharedProductSectionProps}
            />

            <View style={sectionPaddingStyle}>
              <HomePromoBanner
                variant="promo"
                eyebrow={t('home.promoBannerBadge')}
                title={t('home.promoBannerTitle')}
                subtitle={t('home.promoBannerSubtitle')}
                ctaLabel={t('home.promoBannerCta')}
                onPress={home.handlePromoBannerPress}
              />
            </View>

            <HomeProductSection
              title={t('home.bestSellersTitle')}
              products={home.bestSellerProducts}
              {...sharedProductSectionProps}
            />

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

            <HomeProductSection
              title={t('home.topRatedTitle')}
              products={home.topRatedProducts}
              {...sharedProductSectionProps}
            />

            <View style={sectionPaddingStyle}>
              <HomePromoBanner
                variant="spotlight"
                eyebrow={spotlightEyebrow}
                title={t('home.spotlightBannerTitle')}
                subtitle={t('home.spotlightBannerSubtitle')}
                ctaLabel={t('home.spotlightBannerCta')}
                imageSource={
                  home.spotlightCategory?.image ? { uri: home.spotlightCategory.image } : undefined
                }
                onPress={home.handleSpotlightBannerPress}
              />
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

            <HomeReviewsSection
              title={t('home.reviewsTitle')}
              reviews={home.reviews}
              isPending={home.reviewsPending}
              isError={home.reviewsError}
              error={home.reviewsErrorObj}
              onRetry={home.handleRetryReviews}
              retryLabel={t('common.retry')}
              errorTitle={t('home.sectionError')}
              getAuthorName={home.getReviewerDisplayName}
              formatDate={home.formatDate}
              onReviewProductPress={home.handleReviewProductPress}
            />

            <HomeJournalSection
              title={t('home.journalTitle')}
              actionLabel={t('home.journalAllPosts')}
              onActionPress={home.handleSeeAllBlogs}
              blogs={home.blogs}
              isPending={home.blogsPending}
              isError={home.blogsError}
              error={home.blogsErrorObj}
              onRetry={home.handleRetryBlogs}
              retryLabel={t('common.retry')}
              errorTitle={t('home.sectionError')}
              formatDate={home.formatDate}
              onBlogPress={home.handleBlogPress}
            />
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
  brandRow: {
    width: '100%',
  },
  brandCell: {
    flex: 1,
  },
  headerIconButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
