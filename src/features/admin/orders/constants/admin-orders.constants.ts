import type { BadgeTone } from '@/components/ui/StatusBadge';
import { DEFAULT_PAGE_LIMIT } from '@/constants/pagination';
import { formatOrderNumber } from '@/features/orders';
import type { AppLanguage } from '@/types/common';
import { formatTimestamp } from '@/utils/format';

import type {
  AdminOrderCustomerInfo,
  AdminOrderPaymentFilter,
  AdminOrderResolvedProduct,
  AdminOrdersQueryParams,
  AdminOrderStatusFilter,
  OrderCartItemDto,
  OrderDto,
  OrderStatus,
} from '../types';

export const ADMIN_ORDERS_ENDPOINTS = {
  LIST: '/orders/admin',
  BY_ID: (orderId: string) => `/orders/${encodeURIComponent(orderId)}`,
  DELIVER: (orderId: string) => `/orders/${encodeURIComponent(orderId)}/deliver`,
  CANCEL: (orderId: string) => `/orders/${encodeURIComponent(orderId)}`,
} as const;

export const ADMIN_ORDERS_DEFAULTS = {
  PAGE_LIMIT: DEFAULT_PAGE_LIMIT,
  STALE_TIME_LIST_MS: 30_000,
  STALE_TIME_DETAIL_MS: 15_000,
  GC_TIME_MS: 10 * 60_000,
  SKELETON_COUNT: 5,
} as const;

export const ADMIN_ORDER_STATUS_FILTERS: readonly AdminOrderStatusFilter[] = [
  'all',
  'pending',
  'delivered',
  'cancelled',
] as const;

export const ADMIN_ORDER_PAYMENT_FILTERS: readonly AdminOrderPaymentFilter[] = [
  'all',
  'paid',
  'unpaid',
] as const;

export const ADMIN_ORDER_STATUS_TONE: Record<OrderStatus, BadgeTone> = {
  pending: 'warning',
  delivered: 'success',
  cancelled: 'error',
};

export const ADMIN_ORDER_STATUS_LABEL_KEY = {
  pending: 'admin.orders.status.pending',
  delivered: 'admin.orders.status.delivered',
  cancelled: 'admin.orders.status.cancelled',
} as const satisfies Record<OrderStatus, string>;

export const ADMIN_ORDER_STATUS_FILTER_LABEL_KEY = {
  all: 'admin.orders.filters.all',
  pending: 'admin.orders.filters.pending',
  delivered: 'admin.orders.filters.delivered',
  cancelled: 'admin.orders.filters.cancelled',
} as const satisfies Record<AdminOrderStatusFilter, string>;

export const ADMIN_ORDER_PAYMENT_FILTER_LABEL_KEY = {
  all: 'admin.orders.filters.paymentAll',
  paid: 'admin.orders.filters.paymentPaid',
  unpaid: 'admin.orders.filters.paymentUnpaid',
} as const satisfies Record<AdminOrderPaymentFilter, string>;

export function buildAdminOrdersFilterParams(
  status: AdminOrderStatusFilter,
  payment: AdminOrderPaymentFilter,
): Omit<AdminOrdersQueryParams, 'page' | 'limit'> {
  const params: Omit<AdminOrdersQueryParams, 'page' | 'limit'> = {};

  if (status === 'pending') {
    params.isDelivered = 'false';
    params.isCancelled = 'false';
  } else if (status === 'delivered') {
    params.isDelivered = 'true';
    params.isCancelled = 'false';
  } else if (status === 'cancelled') {
    params.isCancelled = 'true';
  }

  if (payment === 'paid') {
    params.isPaid = 'true';
  } else if (payment === 'unpaid') {
    params.isPaid = 'false';
  }

  return params;
}

export function resolveAdminOrderCustomer(user: OrderDto['user']): AdminOrderCustomerInfo {
  if (user && typeof user === 'object') {
    return {
      id: user._id ?? '',
      name: user.name?.trim() || undefined,
      email: user.email?.trim() || undefined,
      phone: user.phone?.trim() || undefined,
      isPopulated: true,
    };
  }

  return {
    id: typeof user === 'string' ? user.trim() : '',
    isPopulated: false,
  };
}

export function resolveAdminOrderProduct(item: OrderCartItemDto): AdminOrderResolvedProduct {
  if (item.product && typeof item.product === 'object') {
    return {
      id: item.product._id ?? '',
      title: item.product.title?.trim() || undefined,
      imageCover: item.product.imageCover?.trim() || undefined,
    };
  }

  return {
    id: typeof item.product === 'string' ? item.product.trim() : '',
  };
}

export function formatAdminOrderDate(
  isoDate: string | undefined,
  language: AppLanguage,
  includeTime = false,
): string {
  if (!isoDate) {
    return '—';
  }
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return '—';
  }
  const locale = language === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US';
  try {
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      ...(includeTime ? { hour: '2-digit', minute: '2-digit' } : {}),
    }).format(parsed);
  } catch {
    return formatTimestamp(parsed, includeTime ? 'MMM d, yyyy HH:mm' : 'MMM d, yyyy');
  }
}

export function getAdminOrderProductFallbackTitle(productId: string): string {
  if (!productId) {
    return '—';
  }
  return `#${formatOrderNumber(productId)}`;
}
