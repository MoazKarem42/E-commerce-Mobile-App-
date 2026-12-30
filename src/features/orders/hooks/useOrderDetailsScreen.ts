import type { ImageSource } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { OrderSummaryRow } from '@/components/commerce/OrderSummaryCard';
import type { BadgeTone } from '@/components/ui/StatusBadge';
import { useDirection } from '@/hooks/useDirection';
import { useToast } from '@/hooks/useToast';
import { ROUTES } from '@/navigation/routes';
import { formatCurrency } from '@/utils/format';

import { canCancelOrder, formatOrderNumber, getOrderStatus } from '../constants';
import { mapOrdersError } from '../services';
import type { OrderStatus } from '../types';
import {
  formatOrderDate,
  formatOrderItemMeta,
  formatShippingAddressLine,
  readSingleParam,
  resolveOrderItemProduct,
} from './order-formatters';
import { useCancelOrderMutation } from './useCancelOrderMutation';
import { useOrderDetailQuery } from './useOrderDetailQuery';

export interface OrderItemSnapshotViewModel {
  id: string;
  title: string;
  meta: string;
  imageSource?: ImageSource;
  price: number;
}

export function useOrderDetailsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { language } = useDirection();
  const { notify } = useToast();

  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const orderId = readSingleParam(params.id);

  const orderQuery = useOrderDetailQuery(orderId);
  const cancelMutation = useCancelOrderMutation();

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isCancelDialogVisible, setIsCancelDialogVisible] = useState(false);

  const order = orderQuery.data;

  const status: OrderStatus = order ? getOrderStatus(order) : 'pending';
  const canCancel = order ? canCancelOrder(order) : false;

  const orderNumberTitle = order
    ? t('orders.orderNumber', { id: formatOrderNumber(order._id) })
    : t('stacks.orderDetails');

  const placedOnLabel = useMemo(
    () =>
      order ? t('orders.placedOn', { date: formatOrderDate(order.createdAt, language, true) }) : '',
    [language, order, t],
  );

  const deliveredOnLabel = useMemo(
    () =>
      order?.isDelivered && order.deliveredAt
        ? t('orders.deliveredOn', { date: formatOrderDate(order.deliveredAt, language, true) })
        : undefined,
    [language, order, t],
  );

  const cancelledOnLabel = useMemo(
    () =>
      order?.isCancelled && order.cancelledAt
        ? t('orders.cancelledOn', { date: formatOrderDate(order.cancelledAt, language, true) })
        : undefined,
    [language, order, t],
  );

  const paymentMethodLabel = order
    ? order.paymentMethodType === 'card'
      ? t('orders.paymentMethod.card')
      : t('orders.paymentMethod.cash')
    : '';

  const paymentStatusLabel = order
    ? order.isPaid
      ? t('orders.paymentStatus.paid')
      : t('orders.paymentStatus.unpaid')
    : '';

  const paymentStatusTone: BadgeTone = order?.isPaid ? 'success' : 'warning';

  const items = useMemo<OrderItemSnapshotViewModel[]>(() => {
    if (!order) {
      return [];
    }
    return order.cartItems.map((item) => {
      const product = resolveOrderItemProduct(item);
      return {
        id: item._id,
        title: product.title || orderNumberTitle,
        meta: formatOrderItemMeta(item, t),
        imageSource: product.imageCover ? { uri: product.imageCover } : undefined,
        price: item.price,
      };
    });
  }, [order, orderNumberTitle, t]);

  const itemsCountLabel = order
    ? t('orders.itemsCount', { count: order.cartItems.reduce((sum, item) => sum + item.count, 0) })
    : '';

  const shippingAddressLine = useMemo(
    () => (order ? formatShippingAddressLine(order.shippingAddress) : ''),
    [order],
  );

  const subtotal = order
    ? Math.max(0, order.totalOrderPrice - order.shippingPrice - order.taxPrice)
    : 0;

  const formattedTotal = useMemo(
    () => (order ? formatCurrency(order.totalOrderPrice, 'EGP', language) : ''),
    [language, order],
  );

  const summaryRows = useMemo<OrderSummaryRow[]>(() => {
    if (!order) {
      return [];
    }
    return [
      {
        label: t('orders.subtotal'),
        value: formatCurrency(subtotal, 'EGP', language),
      },
      {
        label: t('orders.shipping'),
        value: formatCurrency(order.shippingPrice, 'EGP', language),
      },
      {
        label: t('orders.tax'),
        value: formatCurrency(order.taxPrice, 'EGP', language),
      },
    ];
  }, [language, order, subtotal, t]);

  const mappedError = useMemo(
    () => (orderQuery.error ? mapOrdersError(orderQuery.error, t) : null),
    [orderQuery.error, t],
  );

  const isMissingOrderId = !orderId;
  const isInitialLoading = !isMissingOrderId && orderQuery.isPending && !order;
  const isNotFound = isMissingOrderId || Boolean(mappedError?.isNotFound && !order);
  const isError = !isNotFound && orderQuery.isError && !order;

  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.ORDERS);
  }, [router]);

  const handleBackToOrders = useCallback(() => {
    router.replace(ROUTES.ORDERS);
  }, [router]);

  const handleRefresh = useCallback(async () => {
    if (!orderId) {
      return;
    }
    setIsRefreshing(true);
    try {
      await orderQuery.refetch();
    } finally {
      setIsRefreshing(false);
    }
  }, [orderId, orderQuery]);

  const handleRetry = useCallback(() => {
    void orderQuery.refetch();
  }, [orderQuery]);

  const handleOpenCancel = useCallback(() => {
    setIsCancelDialogVisible(true);
  }, []);

  const handleCloseCancel = useCallback(() => {
    if (cancelMutation.isPending) {
      return;
    }
    setIsCancelDialogVisible(false);
  }, [cancelMutation.isPending]);

  const handleConfirmCancel = useCallback(async () => {
    if (!orderId) {
      return;
    }
    try {
      await cancelMutation.mutateAsync(orderId);
      setIsCancelDialogVisible(false);
      notify(t('orders.cancelSuccess'), { tone: 'success' });
    } catch (error) {
      const mapped = mapOrdersError(error, t);
      notify(mapped.message, { tone: 'error' });
    }
  }, [cancelMutation, notify, orderId, t]);

  return {
    order,
    status,
    canCancel,
    orderNumberTitle,
    placedOnLabel,
    deliveredOnLabel,
    cancelledOnLabel,
    paymentMethodLabel,
    paymentStatusLabel,
    paymentStatusTone,
    items,
    itemsCountLabel,
    shippingAddressLine,
    summaryRows,
    formattedTotal,
    isInitialLoading,
    isNotFound,
    isError,
    error: orderQuery.error,
    errorMessage: mappedError?.message,
    isRefreshing,
    isCancelDialogVisible,
    isCancelling: cancelMutation.isPending,
    handlers: {
      handleBack,
      handleBackToOrders,
      handleRefresh,
      handleRetry,
      handleOpenCancel,
      handleCloseCancel,
      handleConfirmCancel,
    },
  };
}
