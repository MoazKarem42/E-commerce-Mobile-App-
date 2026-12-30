import { type Href, router } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { OrderSummaryRow } from '@/components/commerce/OrderSummaryCard';
import {
  couponCodeSchema,
  mapCouponError,
  useActiveCouponsQuery,
  useApplyCouponMutation,
  useCouponDetailQuery,
  useRemoveCouponMutation,
} from '@/features/coupons';
import { useDirection } from '@/hooks/useDirection';
import { useToast } from '@/hooks/useToast';
import { getProductDetailRoute, ROUTES } from '@/navigation/routes';
import { useAuthSession } from '@/navigation/useAuthSession';
import { formatCurrency } from '@/utils/format';

import { EMPTY_CART } from '../constants';
import { mapCartError } from '../services';
import type { CartItemDto, CartSummary, UpdateCartItemAction } from '../types';
import {
  useClearCartMutation,
  useRemoveCartItemMutation,
  useUpdateCartItemQuantityMutation,
} from './useCartMutations';
import { useCartQuery } from './useCartQuery';

export type CartConfirmDialogState =
  { type: 'clear' } | { type: 'remove'; itemId: string; title: string } | null;

export function useCartScreen() {
  const { t } = useTranslation();
  const { language, changeLanguage } = useDirection();
  const { notify } = useToast();
  const { isAuthenticated, isHydrating, setPendingRedirect } = useAuthSession();

  const cartQuery = useCartQuery();
  const updateQtyMutation = useUpdateCartItemQuantityMutation();
  const removeItemMutation = useRemoveCartItemMutation();
  const clearCartMutation = useClearCartMutation();

  const applyCouponMutation = useApplyCouponMutation();
  const removeCouponMutation = useRemoveCouponMutation();

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState<string | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<CartConfirmDialogState>(null);
  const [updatingItemIds, setUpdatingItemIds] = useState<ReadonlySet<string>>(() => new Set());
  const [stockErrorByItemId, setStockErrorByItemId] = useState<Record<string, string>>({});
  const [stockMaxByItemId, setStockMaxByItemId] = useState<Record<string, number>>({});
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastSyncedCart, setLastSyncedCart] = useState<CartSummary | undefined>(undefined);
  const [priceState, setPriceState] = useState<{
    seen: Record<string, number>;
    changed: Record<string, number>;
  }>({ seen: {}, changed: {} });

  const updatingIdsRef = useRef<Set<string>>(new Set());

  const cart = cartQuery.data ?? EMPTY_CART;

  const activeCouponsQuery = useActiveCouponsQuery();
  const matchedActiveCoupon = useMemo(() => {
    if (!cart.couponId || !activeCouponsQuery.data) {
      return null;
    }
    return activeCouponsQuery.data.find((coupon) => coupon._id === cart.couponId) ?? null;
  }, [activeCouponsQuery.data, cart.couponId]);

  const needsCouponFallback =
    isAuthenticated &&
    Boolean(cart.couponId) &&
    matchedActiveCoupon === null &&
    !activeCouponsQuery.isPending;

  const couponDetailQuery = useCouponDetailQuery(needsCouponFallback ? cart.couponId : null);
  const appliedCoupon = matchedActiveCoupon ?? couponDetailQuery.data ?? null;

  if (
    !isAuthenticated &&
    (lastSyncedCart !== undefined || Object.keys(priceState.seen).length > 0)
  ) {
    setLastSyncedCart(undefined);
    setPriceState({ seen: {}, changed: {} });
    setStockErrorByItemId({});
    setStockMaxByItemId({});
    setCouponError(null);
  } else if (
    isAuthenticated &&
    cartQuery.data &&
    !cartQuery.isPlaceholderData &&
    cartQuery.data !== lastSyncedCart
  ) {
    const currentIds = new Set(cartQuery.data.items.map((item) => item._id));
    const nextSeen: Record<string, number> = {};
    const nextChanged: Record<string, number> = {};

    for (const [id, oldPrice] of Object.entries(priceState.changed)) {
      if (currentIds.has(id)) {
        nextChanged[id] = oldPrice;
      }
    }

    for (const item of cartQuery.data.items) {
      const previousPrice = priceState.seen[item._id];
      if (previousPrice !== undefined && previousPrice !== item.price) {
        nextChanged[item._id] = previousPrice;
      }
      nextSeen[item._id] = item.price;
    }

    setLastSyncedCart(cartQuery.data);
    setPriceState({ seen: nextSeen, changed: nextChanged });
  }

  const currentItemIds = useMemo(() => new Set(cart.items.map((item) => item._id)), [cart.items]);

  const activeStockErrorByItemId = useMemo(() => {
    const next: Record<string, string> = {};
    for (const [id, msg] of Object.entries(stockErrorByItemId)) {
      if (currentItemIds.has(id)) {
        next[id] = msg;
      }
    }
    return next;
  }, [currentItemIds, stockErrorByItemId]);

  const activeStockMaxByItemId = useMemo(() => {
    const next: Record<string, number> = {};
    for (const [id, maxQty] of Object.entries(stockMaxByItemId)) {
      if (currentItemIds.has(id)) {
        next[id] = maxQty;
      }
    }
    return next;
  }, [currentItemIds, stockMaxByItemId]);

  const priceChangedByItemId = priceState.changed;

  const lockItem = useCallback((itemId: string) => {
    updatingIdsRef.current.add(itemId);
    setUpdatingItemIds(new Set(updatingIdsRef.current));
  }, []);

  const unlockItem = useCallback((itemId: string) => {
    updatingIdsRef.current.delete(itemId);
    setUpdatingItemIds(new Set(updatingIdsRef.current));
  }, []);

  const clearItemStockState = useCallback((itemId: string) => {
    setStockErrorByItemId((prev) => {
      if (!(itemId in prev)) {
        return prev;
      }
      const next = { ...prev };
      delete next[itemId];
      return next;
    });
    setStockMaxByItemId((prev) => {
      if (!(itemId in prev)) {
        return prev;
      }
      const next = { ...prev };
      delete next[itemId];
      return next;
    });
  }, []);

  const hasValidDiscount =
    cart.couponId !== null &&
    cart.totalPriceAfterDiscount !== null &&
    cart.totalPriceAfterDiscount < cart.totalCartPrice;

  const couponSavings = hasValidDiscount
    ? cart.totalCartPrice - (cart.totalPriceAfterDiscount ?? cart.totalCartPrice)
    : 0;

  const cartTotal = hasValidDiscount
    ? (cart.totalPriceAfterDiscount ?? cart.totalCartPrice)
    : cart.totalCartPrice;

  const formatPrice = useCallback(
    (amount: number) => formatCurrency(amount, 'EGP', language),
    [language],
  );

  const summaryRows = useMemo<OrderSummaryRow[]>(() => {
    const rows: OrderSummaryRow[] = [
      {
        label: t('cart.subtotal'),
        value: formatPrice(cart.totalCartPrice),
        tone: 'default',
      },
    ];
    if (couponSavings > 0) {
      rows.push({
        label: t('cart.couponSavings'),
        value: `-${formatPrice(couponSavings)}`,
        tone: 'success',
      });
    }
    return rows;
  }, [cart.totalCartPrice, couponSavings, formatPrice, t]);

  const formattedTotal = formatPrice(cartTotal);
  const formattedSavings = formatPrice(couponSavings);

  const canProceedToCheckout =
    !cart.isEmpty &&
    Object.keys(activeStockErrorByItemId).length === 0 &&
    updatingItemIds.size === 0 &&
    !clearCartMutation.isPending &&
    !removeItemMutation.isPending;

  const handleToggleLanguage = useCallback(() => {
    void changeLanguage(language === 'ar' ? 'en' : 'ar');
  }, [changeLanguage, language]);

  const handleSignIn = useCallback(() => {
    setPendingRedirect(ROUTES.CART);
    router.push({ pathname: ROUTES.AUTH_LOGIN, params: { returnTo: ROUTES.CART } });
  }, [setPendingRedirect]);

  const handleCreateAccount = useCallback(() => {
    setPendingRedirect(ROUTES.CART);
    router.push({ pathname: ROUTES.AUTH_REGISTER, params: { returnTo: ROUTES.CART } });
  }, [setPendingRedirect]);

  const handleContinueBrowsing = useCallback(() => {
    router.push(ROUTES.HOME);
  }, []);

  const handleBrowseCoupons = useCallback(() => {
    router.push(ROUTES.COUPONS as Href);
  }, []);

  const handleOpenProduct = useCallback((productId: string) => {
    router.push(getProductDetailRoute(productId));
  }, []);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    setStockErrorByItemId({});
    setStockMaxByItemId({});
    setCouponError(null);
    try {
      await Promise.allSettled([cartQuery.refetch(), activeCouponsQuery.refetch()]);
    } finally {
      setIsRefreshing(false);
    }
  }, [activeCouponsQuery, cartQuery]);

  const handleRetry = useCallback(() => {
    void cartQuery.refetch();
  }, [cartQuery]);

  const handleRequestClearCart = useCallback(() => {
    if (cart.isEmpty || clearCartMutation.isPending) {
      return;
    }
    setConfirmDialog({ type: 'clear' });
  }, [cart.isEmpty, clearCartMutation.isPending]);

  const handleRequestRemoveItem = useCallback((item: CartItemDto) => {
    if (updatingIdsRef.current.has(item._id)) {
      return;
    }
    setConfirmDialog({
      type: 'remove',
      itemId: item._id,
      title: item.product.title,
    });
  }, []);

  const handleCancelDialog = useCallback(() => {
    if (clearCartMutation.isPending || removeItemMutation.isPending) {
      return;
    }
    setConfirmDialog(null);
  }, [clearCartMutation.isPending, removeItemMutation.isPending]);

  const handleConfirmDialog = useCallback(async () => {
    const dialog = confirmDialog;
    if (!dialog) {
      return;
    }

    if (dialog.type === 'clear') {
      try {
        await clearCartMutation.mutateAsync();
        setStockErrorByItemId({});
        setStockMaxByItemId({});
        setPriceState({ seen: {}, changed: {} });
        setCouponError(null);
        setConfirmDialog(null);
        notify(t('cart.cartCleared'), { tone: 'success' });
      } catch (error) {
        const mapped = mapCartError(error, t);
        setConfirmDialog(null);
        notify(mapped.message || t('cart.clearError'), { tone: 'error' });
      }
      return;
    }

    lockItem(dialog.itemId);
    try {
      await removeItemMutation.mutateAsync(dialog.itemId);
      clearItemStockState(dialog.itemId);
      setConfirmDialog(null);
      notify(t('cart.itemRemoved'), { tone: 'success' });
    } catch (error) {
      const mapped = mapCartError(error, t);
      setConfirmDialog(null);
      notify(mapped.message || t('cart.removeError'), { tone: 'error' });
    } finally {
      unlockItem(dialog.itemId);
    }
  }, [
    clearCartMutation,
    clearItemStockState,
    confirmDialog,
    lockItem,
    notify,
    removeItemMutation,
    t,
    unlockItem,
  ]);

  const handleQuantityChange = useCallback(
    async (item: CartItemDto, nextQuantity: number) => {
      if (nextQuantity === item.quantity || updatingIdsRef.current.has(item._id)) {
        return;
      }

      if (nextQuantity <= 0) {
        handleRequestRemoveItem(item);
        return;
      }

      const action: UpdateCartItemAction = nextQuantity > item.quantity ? 'increase' : 'decrease';
      if (action === 'decrease') {
        clearItemStockState(item._id);
      }

      lockItem(item._id);
      try {
        await updateQtyMutation.mutateAsync({ itemId: item._id, action });
      } catch (error) {
        const mapped = mapCartError(error, t);
        if (action === 'increase' && mapped.isStockError) {
          setStockMaxByItemId((prev) => ({ ...prev, [item._id]: item.quantity }));
          setStockErrorByItemId((prev) => ({ ...prev, [item._id]: mapped.message }));
        }
        notify(mapped.message, { tone: 'error' });
      } finally {
        unlockItem(item._id);
      }
    },
    [
      clearItemStockState,
      handleRequestRemoveItem,
      lockItem,
      notify,
      t,
      unlockItem,
      updateQtyMutation,
    ],
  );

  const handleCouponInputChange = useCallback((value: string) => {
    setCouponInput(value);
    setCouponError((prev) => (prev !== null ? null : prev));
  }, []);

  const handleApplyCoupon = useCallback(async () => {
    const parsed = couponCodeSchema.safeParse({ code: couponInput });
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      const errorKey = firstIssue?.message ?? 'coupons.codeRequired';
      setCouponError(t(errorKey as never));
      return;
    }

    const code = parsed.data.code;
    setCouponError(null);
    try {
      await applyCouponMutation.mutateAsync({ couponName: code });
      setCouponInput('');
      notify(t('coupons.appliedToast', { code }), { tone: 'success' });
    } catch (error) {
      const mapped = mapCouponError(error, t);
      setCouponError(mapped.message);
    }
  }, [applyCouponMutation, couponInput, notify, t]);

  const handleRemoveCoupon = useCallback(async () => {
    setCouponError(null);
    try {
      await removeCouponMutation.mutateAsync();
      notify(t('coupons.removedToast'), { tone: 'info' });
    } catch (error) {
      const mapped = mapCouponError(error, t);
      setCouponError(mapped.message);
      notify(mapped.message, { tone: 'error' });
    }
  }, [notify, removeCouponMutation, t]);

  const handleProceedToCheckout = useCallback(() => {
    if (!canProceedToCheckout) {
      return;
    }
    router.push(ROUTES.CHECKOUT);
  }, [canProceedToCheckout]);

  const isConfirmLoading =
    confirmDialog?.type === 'clear' ? clearCartMutation.isPending : removeItemMutation.isPending;

  return {
    isAuthenticated,
    isHydrating,
    isInitialLoading: isAuthenticated && cartQuery.isPending,
    isError: isAuthenticated && cartQuery.isError && !cartQuery.data,
    error: cartQuery.error,
    isRefreshing,
    cart,
    appliedCouponCode: appliedCoupon?.name ?? null,
    hasAppliedCoupon: cart.couponId !== null,
    couponSavings,
    formattedSavings,
    cartTotal,
    formattedTotal,
    summaryRows,
    couponInput,
    couponError,
    isApplyingCoupon: applyCouponMutation.isPending,
    isRemovingCoupon: removeCouponMutation.isPending,
    isClearingCart: clearCartMutation.isPending,
    updatingItemIds,
    stockErrorByItemId: activeStockErrorByItemId,
    stockMaxByItemId: activeStockMaxByItemId,
    priceChangedByItemId,
    confirmDialog,
    isConfirmLoading,
    canProceedToCheckout,
    formatPrice,
    handleToggleLanguage,
    handleSignIn,
    handleCreateAccount,
    handleContinueBrowsing,
    handleBrowseCoupons,
    handleOpenProduct,
    handleRefresh,
    handleRetry,
    handleRequestClearCart,
    handleRequestRemoveItem,
    handleCancelDialog,
    handleConfirmDialog,
    handleQuantityChange,
    handleCouponInputChange,
    handleApplyCoupon,
    handleRemoveCoupon,
    handleProceedToCheckout,
  };
}
