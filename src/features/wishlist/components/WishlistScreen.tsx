import { Heart } from 'lucide-react-native';
import React, { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { ProductCard } from '@/components/commerce/ProductCard';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { AppHeader } from '@/components/layout/AppHeader';
import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { getWishlistItemPricing, useWishlistScreen } from '../hooks';
import type { WishlistProductDto } from '../types';
import { WishlistSkeleton } from './WishlistSkeleton';

export function WishlistScreen() {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();
  const { t } = useTranslation();

  const {
    greeting,
    isAuthenticated,
    isHydrating,
    items,
    savedCount,
    isInitialLoading,
    isRefreshing,
    isError,
    error,
    movingProductId,
    removingProductId,
    handleToggleLanguage,
    handleNotificationPress,
    handleSignIn,
    handleCreateAccount,
    handleContinueBrowsing,
    handleBrowseProducts,
    handleOpenProduct,
    handleQuickViewProduct,
    handleRefresh,
    handleRetry,
    handleRemove,
    handleMoveToCart,
  } = useWishlistScreen();

  const renderItem = useCallback(
    ({ item }: { item: WishlistProductDto }) => {
      const pricing = getWishlistItemPricing(item);

      return (
        <ProductCard
          variant="horizontal"
          title={item.title}
          imageSource={item.imageCover ? { uri: item.imageCover } : undefined}
          price={pricing.price}
          originalPrice={pricing.originalPrice}
          discountPercent={pricing.discountPercent}
          addingToCart={movingProductId === item._id}
          removing={removingProductId === item._id}
          addToCartLabel={t('wishlist.addToCart')}
          removeLabel={t('wishlist.removeFromWishlist')}
          quickViewLabel={t('quickView.triggerLabel', { title: item.title })}
          onAddToCart={() => {
            void handleMoveToCart(item);
          }}
          onRemove={() => {
            void handleRemove(item);
          }}
          onQuickView={() => handleQuickViewProduct(item)}
          onPress={() => handleOpenProduct(item._id)}
        />
      );
    },
    [
      handleMoveToCart,
      handleOpenProduct,
      handleQuickViewProduct,
      handleRemove,
      movingProductId,
      removingProductId,
      t,
    ],
  );

  const keyExtractor = useCallback((item: WishlistProductDto) => item._id, []);

  const renderSeparator = useCallback(
    () => <View style={{ height: theme.spacing.listGap }} />,
    [theme.spacing.listGap],
  );

  const listHeader = useMemo(
    () => (
      <View
        style={[
          styles.sectionHeader,
          {
            flexDirection: rowDirection,
            marginBottom: theme.spacing.md,
            gap: theme.spacing.sm,
          },
        ]}
      >
        <AppText variant="sectionTitle" color="textPrimary" style={styles.flexOne}>
          {t('wishlist.title')}
        </AppText>
        {!isInitialLoading && !isError ? (
          <AppText variant="bodySmall" color="textMuted" tabularNums>
            {t('wishlist.savedCount', { count: savedCount })}
          </AppText>
        ) : null}
      </View>
    ),
    [isError, isInitialLoading, rowDirection, savedCount, t, theme.spacing.md, theme.spacing.sm],
  );

  const renderEmpty = useCallback(
    () =>
      isError ? (
        <ErrorState
          error={error}
          title={t('wishlist.loadError')}
          retryLabel={t('wishlist.retry')}
          onRetry={handleRetry}
        />
      ) : (
        <EmptyState
          layout="open"
          tone="brand"
          actionVariant="primary"
          icon={Heart}
          title={t('wishlist.emptyTitle')}
          description={t('wishlist.emptySubtitle')}
          actionLabel={t('wishlist.browseProducts')}
          onAction={handleBrowseProducts}
        />
      ),
    [error, handleBrowseProducts, handleRetry, isError, t],
  );

  const isGuestView = !isAuthenticated && !isHydrating;

  return (
    <ScreenContainer
      scroll={false}
      padded={false}
      backgroundVariant="secondary"
      edges={['top', 'left', 'right']}
    >
      <AppHeader
        greeting={greeting}
        brandName={t('app.name')}
        languageLabel={t('auth.languageToggle')}
        onToggleLanguage={handleToggleLanguage}
        onNotificationPress={handleNotificationPress}
      />

      {isGuestView ? (
        <ScrollView
          style={styles.flexOne}
          contentContainerStyle={[
            styles.centeredContent,
            {
              paddingHorizontal: theme.spacing.screenPadding,
              paddingVertical: theme.spacing.xxl,
              gap: theme.spacing.md,
            },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <EmptyState
            layout="card"
            tone="brand"
            actionVariant="primary"
            icon={Heart}
            title={t('wishlist.guestTitle')}
            description={t('wishlist.guestSubtitle')}
            actionLabel={t('wishlist.signIn')}
            onAction={handleSignIn}
            secondaryActionLabel={t('wishlist.createAccount')}
            onSecondaryAction={handleCreateAccount}
          />
          <AppButton
            label={t('wishlist.continueBrowsing')}
            variant="ghost"
            size="md"
            onPress={handleContinueBrowsing}
          />
        </ScrollView>
      ) : isHydrating || isInitialLoading ? (
        <ScrollView
          style={styles.flexOne}
          contentContainerStyle={{
            paddingHorizontal: theme.spacing.screenPadding,
            paddingTop: theme.spacing.lg,
            paddingBottom: theme.spacing.xxxl,
          }}
          showsVerticalScrollIndicator={false}
        >
          {listHeader}
          <WishlistSkeleton />
        </ScrollView>
      ) : (
        <FlatList
          data={isError ? [] : items}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          ItemSeparatorComponent={renderSeparator}
          ListHeaderComponent={listHeader}
          ListEmptyComponent={renderEmpty}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.listContent,
            {
              paddingHorizontal: theme.spacing.screenPadding,
              paddingTop: theme.spacing.lg,
              paddingBottom: theme.spacing.xxxl,
            },
          ]}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={() => {
                void handleRefresh();
              }}
              tintColor={theme.colors.accent}
              colors={[theme.colors.accent]}
            />
          }
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flexOne: {
    flex: 1,
  },
  centeredContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionHeader: {
    alignItems: 'baseline',
    justifyContent: 'space-between',
    width: '100%',
  },
  listContent: {
    flexGrow: 1,
  },
});
