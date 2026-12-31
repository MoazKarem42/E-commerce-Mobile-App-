import { useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useDirection } from '@/hooks/useDirection';
import { useToast } from '@/hooks/useToast';
import { checkoutConfirmationRoute, ROUTES } from '@/navigation/routes';
import { queryKeys } from '@/services/query/query-keys';
import { formatCurrency } from '@/utils/format';

import {
  formatOrderReference,
  PAYMENT_POLL_INTERVAL_MS,
  PAYMENT_POLL_MAX_ATTEMPTS,
} from '../constants';
import { mapCheckoutError } from '../services';
import { useCancelOrderMutation, useInitPaymobPaymentMutation } from './useCheckoutMutations';
import { useOrderDetailQuery } from './useOrderDetailQuery';

function readSingleParam(value: string | string[] | undefined): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  const trimmed = raw?.trim();
  return trimmed ? trimmed : undefined;
}

export function usePaymentReturnScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { language } = useDirection();
  const { notify } = useToast();

  const rawParams = useLocalSearchParams<{ orderId?: string | string[] }>();
  const orderId = readSingleParam(rawParams.orderId);

  const [pollSession, setPollSession] = useState(0);
  const [pollTimedOut, setPollTimedOut] = useState(false);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [isRetryingPayment, setIsRetryingPayment] = useState(false);
  const [cancelDialogVisible, setCancelDialogVisible] = useState(false);

  const didConfirmRef = useRef(false);

  const initPaymobMutation = useInitPaymobPaymentMutation();
  const cancelOrderMutation = useCancelOrderMutation();

  const orderQuery = useOrderDetailQuery(orderId, {
    refetchInterval: Boolean(orderId) && !pollTimedOut ? PAYMENT_POLL_INTERVAL_MS : false,
  });
  const order = orderQuery.data;

  const shouldPoll = Boolean(orderId) && !pollTimedOut && !order?.isPaid && !order?.isCancelled;

  useEffect(() => {
    if (!shouldPoll) {
      return;
    }

    const timer = setTimeout(() => {
      setPollTimedOut(true);
    }, PAYMENT_POLL_MAX_ATTEMPTS * PAYMENT_POLL_INTERVAL_MS);

    return () => clearTimeout(timer);
  }, [pollSession, shouldPoll]);

  useEffect(() => {
    if (!order?.isPaid || didConfirmRef.current) {
      return;
    }

    didConfirmRef.current = true;
    void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
    notify(t('checkout.paymentConfirmedToast'), { tone: 'success' });
    router.replace(checkoutConfirmationRoute(order._id));
  }, [notify, order, queryClient, router, t]);

  const reference = orderId ? formatOrderReference(orderId) : '';
  const formattedAmount = useMemo(
    () => (order ? formatCurrency(order.totalOrderPrice, 'EGP', language) : '—'),
    [language, order],
  );

  const statusText = useMemo(() => {
    if (order?.isPaid) {
      return t('checkout.statusPaid');
    }
    if (isCheckingStatus || (shouldPoll && orderQuery.isFetching)) {
      return t('checkout.statusChecking');
    }
    return t('checkout.statusUnpaid');
  }, [isCheckingStatus, order?.isPaid, orderQuery.isFetching, shouldPoll, t]);

  const isMissingOrderId = !orderId;
  const isInitialLoading = !isMissingOrderId && orderQuery.isPending && !order;
  const isErrorState = isMissingOrderId || (orderQuery.isError && !order);

  const handleCheckStatus = useCallback(async () => {
    if (!orderId || isCheckingStatus) {
      return;
    }
    setIsCheckingStatus(true);
    try {
      const result = await orderQuery.refetch();
      const refreshedOrder = result.data;
      if (refreshedOrder && !refreshedOrder.isPaid) {
        notify(t('checkout.paymentStillPendingToast'), { tone: 'info' });
      }
    } finally {
      setIsCheckingStatus(false);
    }
  }, [isCheckingStatus, notify, orderId, orderQuery, t]);

  const handleRetryPayment = useCallback(async () => {
    if (!orderId || isRetryingPayment) {
      return;
    }

    setIsRetryingPayment(true);
    try {
      const { paymentUrl } = await initPaymobMutation.mutateAsync(orderId);
      await WebBrowser.openBrowserAsync(paymentUrl);
      setPollTimedOut(false);
      setPollSession((prev) => prev + 1);
      void orderQuery.refetch();
    } catch (error) {
      const mapped = mapCheckoutError(error, t);
      if (mapped.isAlreadyPaid) {
        void orderQuery.refetch();
        return;
      }
      notify(mapped.message, { tone: 'error' });
    } finally {
      setIsRetryingPayment(false);
    }
  }, [initPaymobMutation, isRetryingPayment, notify, orderId, orderQuery, t]);

  const handleOpenCancelDialog = useCallback(() => {
    setCancelDialogVisible(true);
  }, []);

  const handleCloseCancelDialog = useCallback(() => {
    if (!cancelOrderMutation.isPending) {
      setCancelDialogVisible(false);
    }
  }, [cancelOrderMutation.isPending]);

  const handleConfirmCancelOrder = useCallback(async () => {
    if (!orderId || cancelOrderMutation.isPending) {
      return;
    }

    try {
      await cancelOrderMutation.mutateAsync(orderId);
      setPollTimedOut(true);
      setCancelDialogVisible(false);
      notify(t('checkout.orderCancelled'), { tone: 'success' });
      router.replace(ROUTES.CART);
    } catch (error) {
      const mapped = mapCheckoutError(error, t);
      notify(mapped.message, { tone: 'error' });
    }
  }, [cancelOrderMutation, notify, orderId, router, t]);

  const handleViewOrders = useCallback(() => {
    router.replace(ROUTES.ORDERS);
  }, [router]);

  const handleContactSupport = useCallback(() => {
    if (reference) {
      router.push({
        pathname: ROUTES.CONTACT_SUPPORT,
        params: { subject: `${t('checkout.orderReference')} #${reference}` },
      });
      return;
    }
    router.push(ROUTES.CONTACT_SUPPORT);
  }, [reference, router, t]);

  const handleRetryLoad = useCallback(() => {
    void orderQuery.refetch();
  }, [orderQuery]);

  return {
    order,
    reference,
    formattedAmount,
    statusText,
    isInitialLoading,
    isErrorState,
    error: orderQuery.error,
    isCheckingStatus,
    isRetryingPayment,
    isCancelling: cancelOrderMutation.isPending,
    cancelDialogVisible,
    canCancelOrder: Boolean(orderId && !order?.isPaid && !order?.isCancelled),
    handlers: {
      handleCheckStatus,
      handleRetryPayment,
      handleOpenCancelDialog,
      handleCloseCancelDialog,
      handleConfirmCancelOrder,
      handleViewOrders,
      handleContactSupport,
      handleRetryLoad,
    },
  };
}
