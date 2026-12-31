import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BackHandler } from 'react-native';

import type { OrderSummaryRow } from '@/components/commerce/OrderSummaryCard';
import type { AddressDto } from '@/features/addresses';
import { EMPTY_CART, useCartQuery } from '@/features/cart';
import { useDirection } from '@/hooks/useDirection';
import { useToast } from '@/hooks/useToast';
import { checkoutConfirmationRoute, checkoutPaymentReturnRoute, ROUTES } from '@/navigation/routes';
import { queryKeys } from '@/services/query/query-keys';
import { formatCurrency } from '@/utils/format';

import { CHECKOUT_SHIPPING_PRICE, CHECKOUT_TAX_PRICE, hasValidPostalCode } from '../constants';
import { checkoutSubmissionSchema } from '../schemas';
import { mapCheckoutError } from '../services';
import type { CheckoutAddressDto, CheckoutPaymentMethod } from '../types';
import { useCheckoutAddressesQuery } from './useCheckoutAddressesQuery';
import { useCreateOrderMutation, useInitPaymobPaymentMutation } from './useCheckoutMutations';

export function formatAddressLine(address: {
  details: string;
  city: string;
  postalCode?: string;
}): string {
  return [address.details, address.city, address.postalCode]
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part))
    .join(', ');
}

export function useCheckoutScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { language } = useDirection();
  const { notify } = useToast();

  const cartQuery = useCartQuery();
  const addressesQuery = useCheckoutAddressesQuery();
  const createOrderMutation = useCreateOrderMutation();
  const initPaymobMutation = useInitPaymobPaymentMutation();

  const [manualAddressId, setManualAddressId] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<CheckoutPaymentMethod>('cash');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAddressSheetVisible, setIsAddressSheetVisible] = useState(false);

  // Synchronous submission lock and order id ref prevent duplicate POST /orders calls.
  const isSubmittingRef = useRef(false);
  const pendingOrderIdRef = useRef<string | null>(null);

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => isSubmittingRef.current,
    );
    return () => subscription.remove();
  }, []);

  const cart = cartQuery.data ?? EMPTY_CART;
  const addresses = useMemo(() => addressesQuery.data ?? [], [addressesQuery.data]);

  const validAddresses = useMemo(
    () => addresses.filter((addr) => hasValidPostalCode(addr)),
    [addresses],
  );

  const selectedAddressId = useMemo(() => {
    if (manualAddressId && validAddresses.some((addr) => addr._id === manualAddressId)) {
      return manualAddressId;
    }
    return validAddresses[0]?._id ?? null;
  }, [manualAddressId, validAddresses]);

  const selectedAddress: CheckoutAddressDto | undefined = useMemo(
    () => addresses.find((addr) => addr._id === selectedAddressId),
    [addresses, selectedAddressId],
  );

  const hasMissingPostalCodeAddresses = useMemo(
    () => addresses.some((addr) => !hasValidPostalCode(addr)),
    [addresses],
  );

  const itemsCount = cart.totalQuantity;
  const subtotal = cart.totalCartPrice;
  const effectiveSubtotal =
    cart.couponId &&
    cart.totalPriceAfterDiscount !== null &&
    cart.totalPriceAfterDiscount < cart.totalCartPrice
      ? cart.totalPriceAfterDiscount
      : cart.totalCartPrice;
  const couponSavings = Math.max(0, subtotal - effectiveSubtotal);
  const shippingPrice = CHECKOUT_SHIPPING_PRICE;
  const taxPrice = CHECKOUT_TAX_PRICE;
  const total = effectiveSubtotal + shippingPrice + taxPrice;

  const formattedTotal = useMemo(() => formatCurrency(total, 'EGP', language), [language, total]);

  const summaryRows = useMemo<OrderSummaryRow[]>(() => {
    const rows: OrderSummaryRow[] = [
      {
        label: t('checkout.cartSubtotal'),
        value: formatCurrency(subtotal, 'EGP', language),
      },
    ];

    if (couponSavings > 0) {
      rows.push({
        label: t('checkout.couponSavings'),
        value: `-${formatCurrency(couponSavings, 'EGP', language)}`,
        tone: 'success',
      });
    }

    rows.push({
      label: t('checkout.shipping'),
      value: formatCurrency(shippingPrice, 'EGP', language),
    });

    if (taxPrice > 0) {
      rows.push({
        label: t('checkout.tax'),
        value: formatCurrency(taxPrice, 'EGP', language),
      });
    }

    return rows;
  }, [couponSavings, language, shippingPrice, subtotal, t, taxPrice]);

  const isInitialLoading =
    (cartQuery.isPending && !cartQuery.data) || (addressesQuery.isPending && !addressesQuery.data);
  const isErrorState =
    (cartQuery.isError && !cartQuery.data) || (addressesQuery.isError && !addressesQuery.data);
  const loadError = cartQuery.error ?? addressesQuery.error;
  const isCartEmpty = !isInitialLoading && !isErrorState && cart.isEmpty;

  const canPlaceOrder =
    !cart.isEmpty &&
    Boolean(selectedAddress) &&
    Boolean(selectedAddress && hasValidPostalCode(selectedAddress)) &&
    !isSubmitting;

  const handleBack = useCallback(() => {
    if (isSubmittingRef.current) {
      return;
    }
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.CART);
  }, [router]);

  const handleBackToCart = useCallback(() => {
    router.replace(ROUTES.CART);
  }, [router]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await Promise.allSettled([cartQuery.refetch(), addressesQuery.refetch()]);
    } finally {
      setIsRefreshing(false);
    }
  }, [addressesQuery, cartQuery]);

  const handleRefreshAddresses = useCallback(() => {
    void addressesQuery.refetch();
  }, [addressesQuery]);

  const handleAddAddress = useCallback(() => {
    setIsAddressSheetVisible(true);
  }, []);

  const handleCloseAddressSheet = useCallback(() => {
    setIsAddressSheetVisible(false);
  }, []);

  const handleAddressSaved = useCallback((saved: AddressDto) => {
    setSubmitError(null);
    setManualAddressId(saved._id);
    setIsAddressSheetVisible(false);
  }, []);

  const handleRetryLoad = useCallback(() => {
    void Promise.allSettled([cartQuery.refetch(), addressesQuery.refetch()]);
  }, [addressesQuery, cartQuery]);

  const handleSelectAddress = useCallback(
    (address: CheckoutAddressDto) => {
      if (!hasValidPostalCode(address)) {
        notify(t('checkout.missingPostalCodeWarning'), { tone: 'warning' });
        return;
      }
      setSubmitError(null);
      setManualAddressId(address._id);
    },
    [notify, t],
  );

  const handleSelectPaymentMethod = useCallback((method: CheckoutPaymentMethod) => {
    setSubmitError(null);
    setPaymentMethod(method);
  }, []);

  const handlePlaceOrder = useCallback(async () => {
    if (isSubmittingRef.current || !selectedAddress || cart.isEmpty) {
      return;
    }

    if (!hasValidPostalCode(selectedAddress)) {
      setSubmitError(t('checkout.missingPostalCodeBanner'));
      return;
    }

    const parsed = checkoutSubmissionSchema.safeParse({
      addressId: selectedAddress._id,
      paymentMethod,
    });
    if (!parsed.success) {
      setSubmitError(t('checkout.submitError'));
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      if (parsed.data.paymentMethod === 'cash') {
        const order = await createOrderMutation.mutateAsync({
          address_id: parsed.data.addressId,
        });
        router.replace(checkoutConfirmationRoute(order._id));
        return;
      }

      let orderId = pendingOrderIdRef.current;
      if (!orderId) {
        const order = await createOrderMutation.mutateAsync({
          address_id: parsed.data.addressId,
        });
        orderId = order._id;
        pendingOrderIdRef.current = orderId;
      }

      try {
        const { paymentUrl } = await initPaymobMutation.mutateAsync(orderId);
        await WebBrowser.openBrowserAsync(paymentUrl);
      } catch (payError) {
        const mapped = mapCheckoutError(payError, t);
        notify(mapped.message, { tone: 'error' });
      }

      router.replace(checkoutPaymentReturnRoute(orderId));
    } catch (error) {
      const mapped = mapCheckoutError(error, t);
      setSubmitError(mapped.message);
      notify(mapped.message, { tone: 'error' });

      if (mapped.isStockError || mapped.isCartEmpty) {
        void queryClient.invalidateQueries({ queryKey: queryKeys.cart.all });
      }
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  }, [
    cart.isEmpty,
    createOrderMutation,
    initPaymobMutation,
    notify,
    paymentMethod,
    queryClient,
    router,
    selectedAddress,
    t,
  ]);

  return {
    addresses,
    selectedAddressId,
    paymentMethod,
    hasMissingPostalCodeAddresses,
    itemsCount,
    subtotal,
    effectiveSubtotal,
    couponSavings,
    shippingPrice,
    taxPrice,
    total,
    formattedTotal,
    summaryRows,
    submitError,
    isInitialLoading,
    isErrorState,
    loadError,
    isCartEmpty,
    isRefreshing,
    isSubmitting,
    isAddressSheetVisible,
    canPlaceOrder,
    handlers: {
      handleBack,
      handleBackToCart,
      handleRefresh,
      handleRefreshAddresses,
      handleAddAddress,
      handleCloseAddressSheet,
      handleAddressSaved,
      handleRetryLoad,
      handleSelectAddress,
      handleSelectPaymentMethod,
      handlePlaceOrder,
    },
  };
}
