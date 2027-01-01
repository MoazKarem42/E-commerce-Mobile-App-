import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { OrderSummaryRow } from '@/components/commerce/OrderSummaryCard';
import type { BadgeTone } from '@/components/ui/StatusBadge';
import { getSingleParam, mapAdminError } from '@/features/admin/shared';
import { formatOrderNumber, getOrderStatus } from '@/features/orders';
import { useDirection } from '@/hooks/useDirection';
import { useToast } from '@/hooks/useToast';
import { ROUTES } from '@/navigation/routes';
import { formatCurrency } from '@/utils/format';

import {
  ADMIN_ORDER_STATUS_LABEL_KEY,
  ADMIN_ORDER_STATUS_TONE,
  formatAdminOrderDate,
  getAdminOrderProductFallbackTitle,
  resolveAdminOrderCustomer,
  resolveAdminOrderProduct,
} from '../constants';
import type {
  AdminOrderCustomerInfo,
  AdminOrderDetailItemViewModel,
  OrderDto,
  OrderStatus,
} from '../types';
import {
  useCancelAdminOrderMutation,
  useMarkOrderDeliveredMutation,
} from './useAdminOrdersMutations';
import { useAdminOrderDetailQuery } from './useAdminOrdersQueries';

export interface UseAdminOrderDetailScreenResult {
  order: OrderDto | undefined;
  shortId: string;
  headerTitle: string;
  status: OrderStatus;
  statusLabel: string;
  statusTone: BadgeTone;
  paymentStatusLabel: string;
  paymentStatusTone: BadgeTone;
  paymentMethodLabel: string;
  createdAtLabel: string;
  paidAtLabel: string | undefined;
  deliveredAtLabel: string | undefined;
  cancelledAtLabel: string | undefined;
  customer: AdminOrderCustomerInfo;
  items: AdminOrderDetailItemViewModel[];
  itemsCount: number;
  summaryRows: OrderSummaryRow[];
  formattedTotal: string;
  canDeliver: boolean;
  canCancel: boolean;
  showCodHint: boolean;
  isInitialLoading: boolean;
  isRefreshing: boolean;
  isErrorState: boolean;
  isNotFound: boolean;
  errorMessage: string | undefined;
  isDeliverDialogOpen: boolean;
  isCancelDialogOpen: boolean;
  isDelivering: boolean;
  isCancelling: boolean;
  deliverDialogDescription: string;
  handlers: {
    onBack: () => void;
    onRefresh: () => void;
    onRetry: () => void;
    onOpenDeliverDialog: () => void;
    onCloseDeliverDialog: () => void;
    onConfirmDeliver: () => void;
    onOpenCancelDialog: () => void;
    onCloseCancelDialog: () => void;
    onConfirmCancel: () => void;
  };
}

export function useAdminOrderDetailScreen(): UseAdminOrderDetailScreenResult {
  const router = useRouter();
  const { t } = useTranslation();
  const { language } = useDirection();
  const { notify } = useToast();

  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const orderId = getSingleParam(params.id);

  const orderQuery = useAdminOrderDetailQuery(orderId);
  const deliverMutation = useMarkOrderDeliveredMutation();
  const cancelMutation = useCancelAdminOrderMutation();

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isDeliverDialogOpen, setIsDeliverDialogOpen] = useState(false);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);

  const order = orderQuery.data;
  const effectiveId = order?._id ?? orderId ?? '';
  const shortId = effectiveId ? formatOrderNumber(effectiveId) : '';
  const headerTitle = shortId
    ? t('admin.orders.orderPrefix', { id: shortId })
    : t('admin.orders.detailTitle');

  const status: OrderStatus = order ? getOrderStatus(order) : 'pending';
  const statusLabel = t(ADMIN_ORDER_STATUS_LABEL_KEY[status]);
  const statusTone = ADMIN_ORDER_STATUS_TONE[status];

  const paymentStatusLabel = order?.isPaid
    ? t('admin.orders.status.paid')
    : t('admin.orders.status.unpaid');
  const paymentStatusTone: BadgeTone = order?.isPaid ? 'success' : 'warning';

  const paymentMethodLabel =
    order?.paymentMethodType === 'card'
      ? t('admin.orders.paymentMethod.card')
      : t('admin.orders.paymentMethod.cash');

  const createdAtLabel = useMemo(
    () => (order ? formatAdminOrderDate(order.createdAt, language, true) : '—'),
    [language, order],
  );

  const paidAtLabel = useMemo(
    () =>
      order?.isPaid && order.paidAt
        ? formatAdminOrderDate(order.paidAt, language, true)
        : undefined,
    [language, order],
  );

  const deliveredAtLabel = useMemo(
    () =>
      order?.isDelivered && order.deliveredAt
        ? formatAdminOrderDate(order.deliveredAt, language, true)
        : undefined,
    [language, order],
  );

  const cancelledAtLabel = useMemo(
    () =>
      order?.isCancelled && order.cancelledAt
        ? formatAdminOrderDate(order.cancelledAt, language, true)
        : undefined,
    [language, order],
  );

  const customer = useMemo<AdminOrderCustomerInfo>(
    () => (order ? resolveAdminOrderCustomer(order.user) : { id: '', isPopulated: false }),
    [order],
  );

  const items = useMemo<AdminOrderDetailItemViewModel[]>(() => {
    if (!order) {
      return [];
    }
    return order.cartItems.map((item) => {
      const resolvedProduct = resolveAdminOrderProduct(item);
      return {
        id: item._id,
        title: resolvedProduct.title ?? getAdminOrderProductFallbackTitle(resolvedProduct.id),
        imageCover: resolvedProduct.imageCover,
        count: item.count,
        color: item.color?.trim() || undefined,
        price: item.price,
      };
    });
  }, [order]);

  const itemsCount = useMemo(
    () => (order ? order.cartItems.reduce((sum, item) => sum + (item.count || 0), 0) : 0),
    [order],
  );

  const subtotal = order
    ? Math.max(0, order.totalOrderPrice - order.shippingPrice - order.taxPrice)
    : 0;

  const summaryRows = useMemo<OrderSummaryRow[]>(() => {
    if (!order) {
      return [];
    }
    return [
      {
        label: t('admin.orders.detail.subtotal'),
        value: formatCurrency(subtotal, 'EGP', language),
      },
      {
        label: t('admin.orders.detail.shipping'),
        value: formatCurrency(order.shippingPrice, 'EGP', language),
      },
      {
        label: t('admin.orders.detail.tax'),
        value: formatCurrency(order.taxPrice, 'EGP', language),
      },
    ];
  }, [language, order, subtotal, t]);

  const formattedTotal = useMemo(
    () => (order ? formatCurrency(order.totalOrderPrice, 'EGP', language) : ''),
    [language, order],
  );

  const canDeliver = Boolean(order && !order.isDelivered && !order.isCancelled);
  const canCancel = Boolean(order && !order.isCancelled && !order.isDelivered);
  const showCodHint = Boolean(canDeliver && order?.paymentMethodType === 'cash');

  const deliverDialogDescription =
    order?.paymentMethodType === 'cash'
      ? t('admin.orders.confirm.deliverCodMessage')
      : t('admin.orders.confirm.deliverMessage');

  const mappedError = orderQuery.isError ? mapAdminError(orderQuery.error, t) : undefined;
  const isInitialLoading = Boolean(orderId) && orderQuery.isPending && !order;
  const isNotFound = !orderId || Boolean(mappedError?.isNotFound && !order);
  const isErrorState = Boolean(orderQuery.isError && !order && !isNotFound);
  const errorMessage = mappedError?.message;

  const onBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.ADMIN_ORDERS);
  }, [router]);

  const onRefresh = useCallback(() => {
    if (!orderId) {
      return;
    }
    setIsRefreshing(true);
    void orderQuery.refetch().finally(() => {
      setIsRefreshing(false);
    });
  }, [orderId, orderQuery]);

  const onRetry = useCallback(() => {
    void orderQuery.refetch();
  }, [orderQuery]);

  const onOpenDeliverDialog = useCallback(() => {
    setIsDeliverDialogOpen(true);
  }, []);

  const onCloseDeliverDialog = useCallback(() => {
    if (!deliverMutation.isPending) {
      setIsDeliverDialogOpen(false);
    }
  }, [deliverMutation.isPending]);

  const onConfirmDeliver = useCallback(() => {
    if (!order || deliverMutation.isPending) {
      return;
    }
    void (async () => {
      try {
        await deliverMutation.mutateAsync(order._id);
        setIsDeliverDialogOpen(false);
        notify(t('admin.orders.toasts.deliveredSuccess'), { tone: 'success' });
      } catch (error) {
        const mapped = mapAdminError(error, t);
        notify(mapped.message, { tone: 'error' });
      }
    })();
  }, [deliverMutation, notify, order, t]);

  const onOpenCancelDialog = useCallback(() => {
    setIsCancelDialogOpen(true);
  }, []);

  const onCloseCancelDialog = useCallback(() => {
    if (!cancelMutation.isPending) {
      setIsCancelDialogOpen(false);
    }
  }, [cancelMutation.isPending]);

  const onConfirmCancel = useCallback(() => {
    if (!order || cancelMutation.isPending) {
      return;
    }
    void (async () => {
      try {
        await cancelMutation.mutateAsync(order._id);
        setIsCancelDialogOpen(false);
        notify(t('admin.orders.toasts.cancelledSuccess'), { tone: 'success' });
      } catch (error) {
        const mapped = mapAdminError(error, t);
        notify(mapped.message, { tone: 'error' });
      }
    })();
  }, [cancelMutation, notify, order, t]);

  return {
    order,
    shortId,
    headerTitle,
    status,
    statusLabel,
    statusTone,
    paymentStatusLabel,
    paymentStatusTone,
    paymentMethodLabel,
    createdAtLabel,
    paidAtLabel,
    deliveredAtLabel,
    cancelledAtLabel,
    customer,
    items,
    itemsCount,
    summaryRows,
    formattedTotal,
    canDeliver,
    canCancel,
    showCodHint,
    isInitialLoading,
    isRefreshing,
    isErrorState,
    isNotFound,
    errorMessage,
    isDeliverDialogOpen,
    isCancelDialogOpen,
    isDelivering: deliverMutation.isPending,
    isCancelling: cancelMutation.isPending,
    deliverDialogDescription,
    handlers: {
      onBack,
      onRefresh,
      onRetry,
      onOpenDeliverDialog,
      onCloseDeliverDialog,
      onConfirmDeliver,
      onOpenCancelDialog,
      onCloseCancelDialog,
      onConfirmCancel,
    },
  };
}
