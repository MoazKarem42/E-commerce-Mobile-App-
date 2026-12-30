import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import type { OrderSummaryRow } from '@/components/commerce/OrderSummaryCard';
import { useDirection } from '@/hooks/useDirection';
import { ROUTES } from '@/navigation/routes';
import { formatCurrency, formatTimestamp } from '@/utils/format';

import { formatOrderReference } from '../constants';
import { formatAddressLine } from './useCheckoutScreen';
import { useOrderDetailQuery } from './useOrderDetailQuery';

function readSingleParam(value: string | string[] | undefined): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  const trimmed = raw?.trim();
  return trimmed ? trimmed : undefined;
}

function formatOrderDate(isoDate: string, language: 'en' | 'ar'): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return '—';
  }
  try {
    return new Intl.DateTimeFormat(language === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(parsed);
  } catch {
    return formatTimestamp(parsed, 'MMM d, yyyy HH:mm');
  }
}

export function useOrderConfirmationScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { language } = useDirection();

  const rawParams = useLocalSearchParams<{ orderId?: string | string[] }>();
  const orderId = readSingleParam(rawParams.orderId);

  const orderQuery = useOrderDetailQuery(orderId);
  const order = orderQuery.data;

  const reference = order ? formatOrderReference(order._id) : '';
  const formattedDate = useMemo(
    () => (order ? formatOrderDate(order.createdAt, language) : ''),
    [language, order],
  );

  const isPaidOrder = Boolean(order?.isPaid || order?.paymentMethodType === 'card');
  const paymentBadgeLabel = isPaidOrder
    ? t('checkout.confirmationPaidBadge')
    : t('checkout.confirmationCodBadge');
  const paymentBadgeTone = order?.isPaid ? ('success' as const) : ('warning' as const);

  const shippingAddressLine = useMemo(
    () => (order ? formatAddressLine(order.shippingAddress) : ''),
    [order],
  );

  const itemsSubtotal = order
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

    const rows: OrderSummaryRow[] = [
      {
        label: t('checkout.itemsSubtotal'),
        value: formatCurrency(itemsSubtotal, 'EGP', language),
      },
      {
        label: t('checkout.shipping'),
        value: formatCurrency(order.shippingPrice, 'EGP', language),
      },
    ];

    if (order.taxPrice > 0) {
      rows.push({
        label: t('checkout.tax'),
        value: formatCurrency(order.taxPrice, 'EGP', language),
      });
    }

    return rows;
  }, [itemsSubtotal, language, order, t]);

  const isMissingOrderId = !orderId;
  const isInitialLoading = !isMissingOrderId && orderQuery.isPending && !order;
  const isErrorState = isMissingOrderId || (orderQuery.isError && !order);

  const handleViewOrders = useCallback(() => {
    router.replace(ROUTES.ORDERS);
  }, [router]);

  const handleContinueShopping = useCallback(() => {
    router.replace(ROUTES.HOME);
  }, [router]);

  const handleRetry = useCallback(() => {
    void orderQuery.refetch();
  }, [orderQuery]);

  return {
    order,
    reference,
    formattedDate,
    paymentBadgeLabel,
    paymentBadgeTone,
    shippingAddressLine,
    summaryRows,
    formattedTotal,
    isInitialLoading,
    isErrorState,
    error: orderQuery.error,
    handlers: {
      handleViewOrders,
      handleContinueShopping,
      handleRetry,
    },
  };
}
