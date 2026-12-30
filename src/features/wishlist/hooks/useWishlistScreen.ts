import { skipToken, useQuery } from '@tanstack/react-query';
import { type Href, router } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { mapCartError, useAddToCartMutation } from '@/features/cart';
import { useProductQuickView } from '@/features/products/hooks/useProductQuickView';
import { useDirection } from '@/hooks/useDirection';
import { useToast } from '@/hooks/useToast';
import { getProductDetailRoute, ROUTES } from '@/navigation/routes';
import { useAuthSession } from '@/navigation/useAuthSession';
import { queryKeys } from '@/services/query/query-keys';

import { mapWishlistError } from '../services';
import type { WishlistItemPricing, WishlistProductDto, WishlistProfileCache } from '../types';
import { useRemoveWishlistMutation } from './useWishlistMutations';
import { useWishlistQuery } from './useWishlistQuery';

export function getWishlistItemPricing(item: WishlistProductDto): WishlistItemPricing {
  const hasValidDiscount =
    item.priceAfterDiscount !== undefined &&
    item.priceAfterDiscount > 0 &&
    item.priceAfterDiscount < item.price &&
    item.price > 0;

  if (hasValidDiscount && item.priceAfterDiscount !== undefined) {
    return {
      price: item.priceAfterDiscount,
      originalPrice: item.price,
      discountPercent: Math.round(((item.price - item.priceAfterDiscount) / item.price) * 100),
    };
  }

  return { price: item.price };
}

export function useWishlistScreen() {
  const { t } = useTranslation();
  const { language, changeLanguage } = useDirection();
  const { notify } = useToast();
  const { isAuthenticated, isGuest, isHydrating, setPendingRedirect } = useAuthSession();

  const [movingProductId, setMovingProductId] = useState<string | null>(null);
  const [removingProductId, setRemovingProductId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Guard against rapid duplicate taps before React re-renders disabled states.
  const activeProductIdsRef = useRef<Set<string>>(new Set());

  const profileQuery = useQuery<WishlistProfileCache>({
    queryKey: queryKeys.profile.all,
    queryFn: skipToken,
    enabled: false,
  });
  const wishlistQuery = useWishlistQuery();
  const removeWishlistMutation = useRemoveWishlistMutation();
  const addToCartMutation = useAddToCartMutation();
  const { openQuickView } = useProductQuickView();

  const greeting = profileQuery.data?.name
    ? t('home.greetingUser', { name: profileQuery.data.name })
    : t('home.greetingGuest');

  const items = useMemo(() => wishlistQuery.data ?? [], [wishlistQuery.data]);
  const isInitialLoading = isAuthenticated && wishlistQuery.isPending;

  const handleToggleLanguage = useCallback(() => {
    void changeLanguage(language === 'en' ? 'ar' : 'en');
  }, [changeLanguage, language]);

  const handleNotificationPress = useCallback(() => {
    notify(t('home.notificationsToast'));
  }, [notify, t]);

  const handleSignIn = useCallback(() => {
    setPendingRedirect(ROUTES.WISHLIST);
    router.push({
      pathname: ROUTES.AUTH_LOGIN,
      params: { returnTo: ROUTES.WISHLIST },
    });
  }, [setPendingRedirect]);

  const handleCreateAccount = useCallback(() => {
    setPendingRedirect(ROUTES.WISHLIST);
    router.push({
      pathname: ROUTES.AUTH_REGISTER,
      params: { returnTo: ROUTES.WISHLIST },
    });
  }, [setPendingRedirect]);

  const handleContinueBrowsing = useCallback(() => {
    router.push(ROUTES.HOME);
  }, []);

  const handleBrowseProducts = useCallback(() => {
    router.push(ROUTES.HOME);
  }, []);

  const handleOpenProduct = useCallback((productId: string) => {
    router.push(getProductDetailRoute(productId) as Href);
  }, []);

  const handleQuickViewProduct = useCallback(
    (item: WishlistProductDto) => {
      openQuickView(item);
    },
    [openQuickView],
  );

  const handleRefresh = useCallback(async () => {
    if (!isAuthenticated) {
      return;
    }
    setIsRefreshing(true);
    try {
      await wishlistQuery.refetch();
    } finally {
      setIsRefreshing(false);
    }
  }, [isAuthenticated, wishlistQuery]);

  const handleRetry = useCallback(() => {
    void wishlistQuery.refetch();
  }, [wishlistQuery]);

  const handleRemove = useCallback(
    async (item: WishlistProductDto) => {
      if (activeProductIdsRef.current.has(item._id)) {
        return;
      }
      activeProductIdsRef.current.add(item._id);
      setRemovingProductId(item._id);

      try {
        await removeWishlistMutation.mutateAsync(item._id);
        notify(t('wishlist.removedFromWishlist'), { tone: 'success' });
      } catch (error) {
        const mapped = mapWishlistError(error, t);
        if (mapped.isNotFound) {
          notify(t('wishlist.removedFromWishlist'), { tone: 'success' });
        } else {
          notify(mapped.message, { tone: 'error' });
        }
      } finally {
        activeProductIdsRef.current.delete(item._id);
        setRemovingProductId((current) => (current === item._id ? null : current));
      }
    },
    [notify, removeWishlistMutation, t],
  );

  const handleMoveToCart = useCallback(
    async (item: WishlistProductDto) => {
      if (activeProductIdsRef.current.has(item._id)) {
        return;
      }
      activeProductIdsRef.current.add(item._id);
      setMovingProductId(item._id);

      try {
        await addToCartMutation.mutateAsync({ product: item._id, quantity: 1 });
      } catch (error) {
        const mapped = mapCartError(error, t);
        notify(mapped.message, { tone: 'error' });
        activeProductIdsRef.current.delete(item._id);
        setMovingProductId((current) => (current === item._id ? null : current));
        return;
      }

      try {
        await removeWishlistMutation.mutateAsync(item._id);
      } catch {
        // Non-fatal: the item is already in the cart and cache invalidation will resync wishlist.
      } finally {
        activeProductIdsRef.current.delete(item._id);
        setMovingProductId((current) => (current === item._id ? null : current));
      }

      notify(t('wishlist.movedToCart'), { tone: 'success' });
    },
    [addToCartMutation, notify, removeWishlistMutation, t],
  );

  return {
    greeting,
    isAuthenticated,
    isGuest,
    isHydrating,
    items,
    savedCount: items.length,
    isInitialLoading,
    isRefreshing,
    isError: isAuthenticated && wishlistQuery.isError,
    error: wishlistQuery.error,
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
  };
}
