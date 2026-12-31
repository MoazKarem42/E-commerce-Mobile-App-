import { useQueryClient } from '@tanstack/react-query';
import type { ImageSource } from 'expo-image';
import { type Href, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { AppBadgeTone } from '@/components/ui/AppBadge';
import { useDirection } from '@/hooks/useDirection';
import { useToast } from '@/hooks/useToast';
import { getOrderDetailRoute, ROUTES } from '@/navigation/routes';
import { flattenPaginatedPages, resetInfiniteQueryToFirstPage } from '@/services/query/pagination';
import { queryKeys } from '@/services/query/query-keys';

import {
  canCancelOrder,
  DEFAULT_ORDERS_LIMIT,
  formatOrderNumber,
  getOrderStatus,
} from '../constants';
import { mapOrdersError } from '../services';
import type { OrderDto } from '../types';
import {
  formatOrderDate,
  formatOrderItemMeta,
  getOrderStatusBadgeTone,
  resolveOrderItemProduct,
} from './order-formatters';
import { useCancelOrderMutation } from './useCancelOrderMutation';
import { useMyOrdersInfiniteQuery } from './useMyOrdersInfiniteQuery';

export interface OrderCardViewModel {
  id: string;
  orderNumber: string;
  date: string;
  paymentLabel: string;
  statusLabel: string;
  statusTone: AppBadgeTone;
  paymentStatusLabel: string;
  paymentStatusTone: AppBadgeTone;
  itemTitle: string;
  itemMeta?: string;
  itemImageSource?: ImageSource;
  extraItemsCount: number;
  extraItemsLabel?: string;
  total: number;
  canCancel: boolean;
}

export function useOrdersScreen(limit = DEFAULT_ORDERS_LIMIT) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { language } = useDirection();
  const { notify } = useToast();

  const ordersQuery = useMyOrdersInfiniteQuery(limit);
  const cancelMutation = useCancelOrderMutation();

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [orderToCancelId, setOrderToCancelId] = useState<string | null>(null);

  const orders = useMemo(
    () => flattenPaginatedPages<OrderDto>(ordersQuery.data?.pages, (order) => order._id),
    [ordersQuery.data?.pages],
  );

  const totalCount = ordersQuery.data?.pages[0]?.meta.totalItems ?? orders.length;

  const orderCards = useMemo<OrderCardViewModel[]>(
    () =>
      orders.map((order) => {
        const status = getOrderStatus(order);
        const orderNumber = t('orders.orderNumber', { id: formatOrderNumber(order._id) });
        const firstItem = order.cartItems[0];
        const firstProduct = firstItem ? resolveOrderItemProduct(firstItem) : null;
        const extraItemsCount = Math.max(0, order.cartItems.length - 1);

        return {
          id: order._id,
          orderNumber,
          date: formatOrderDate(order.createdAt, language),
          paymentLabel:
            order.paymentMethodType === 'card'
              ? t('orders.paymentMethod.card')
              : t('orders.paymentMethod.cash'),
          statusLabel: t(`orders.status.${status}`),
          statusTone: getOrderStatusBadgeTone(status),
          paymentStatusLabel: order.isPaid
            ? t('orders.paymentStatus.paid')
            : t('orders.paymentStatus.unpaid'),
          paymentStatusTone: order.isPaid ? 'success' : 'warning',
          itemTitle: firstProduct?.title || orderNumber,
          itemMeta: firstItem ? formatOrderItemMeta(firstItem, t) : undefined,
          itemImageSource: firstProduct?.imageCover ? { uri: firstProduct.imageCover } : undefined,
          extraItemsCount,
          extraItemsLabel:
            extraItemsCount > 0 ? t('orders.extraItems', { count: extraItemsCount }) : undefined,
          total: order.totalOrderPrice,
          canCancel: canCancelOrder(order),
        };
      }),
    [language, orders, t],
  );

  const isInitialLoading = ordersQuery.isPending && orders.length === 0;
  const isError = ordersQuery.isError && orders.length === 0;
  const isEmpty = !isInitialLoading && !isError && orders.length === 0;

  const errorMessage = useMemo(
    () => (ordersQuery.error ? mapOrdersError(ordersQuery.error, t).message : undefined),
    [ordersQuery.error, t],
  );

  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.PROFILE);
  }, [router]);

  const handleOrderPress = useCallback(
    (orderId: string) => {
      router.push(getOrderDetailRoute(orderId) as unknown as Href);
    },
    [router],
  );

  const handleStartShopping = useCallback(() => {
    router.push(ROUTES.PRODUCTS);
  }, [router]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await resetInfiniteQueryToFirstPage(queryClient, queryKeys.orders.infinite(limit));
    } finally {
      setIsRefreshing(false);
    }
  }, [limit, queryClient]);

  const handleRetry = useCallback(() => {
    void ordersQuery.refetch();
  }, [ordersQuery]);

  const handleLoadMore = useCallback(() => {
    if (!ordersQuery.hasNextPage || ordersQuery.isFetchingNextPage) {
      return;
    }
    void ordersQuery.fetchNextPage();
  }, [ordersQuery]);

  const handleOpenCancel = useCallback((orderId: string) => {
    setOrderToCancelId(orderId);
  }, []);

  const handleCloseCancel = useCallback(() => {
    if (cancelMutation.isPending) {
      return;
    }
    setOrderToCancelId(null);
  }, [cancelMutation.isPending]);

  const handleConfirmCancel = useCallback(async () => {
    if (!orderToCancelId) {
      return;
    }
    try {
      await cancelMutation.mutateAsync(orderToCancelId);
      setOrderToCancelId(null);
      notify(t('orders.cancelSuccess'), { tone: 'success' });
    } catch (error) {
      const mapped = mapOrdersError(error, t);
      notify(mapped.message, { tone: 'error' });
    }
  }, [cancelMutation, notify, orderToCancelId, t]);

  return {
    orderCards,
    totalCount,
    isInitialLoading,
    isError,
    isEmpty,
    error: ordersQuery.error,
    errorMessage,
    isRefreshing,
    hasNextPage: Boolean(ordersQuery.hasNextPage),
    isFetchingNextPage: ordersQuery.isFetchingNextPage,
    isCancelDialogVisible: Boolean(orderToCancelId),
    isCancelling: cancelMutation.isPending,
    handlers: {
      handleBack,
      handleOrderPress,
      handleStartShopping,
      handleRefresh,
      handleRetry,
      handleLoadMore,
      handleOpenCancel,
      handleCloseCancel,
      handleConfirmCancel,
    },
  };
}
