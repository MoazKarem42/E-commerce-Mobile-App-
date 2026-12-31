import { DEFAULT_PAGE_LIMIT } from '@/constants/pagination';

import type { OrderDto, OrderStatus } from '../types';

export const ORDERS_ENDPOINTS = {
  MY_ORDERS: '/orders/my-orders',
  ORDER_BY_ID: (orderId: string) => `/orders/${encodeURIComponent(orderId)}`,
} as const;

export const DEFAULT_ORDERS_LIMIT = DEFAULT_PAGE_LIMIT;
export const ORDERS_STALE_TIME_MS = 30_000;
export const ORDER_DETAIL_STALE_TIME_MS = 15_000;

export function getOrderStatus(order: Pick<OrderDto, 'isCancelled' | 'isDelivered'>): OrderStatus {
  if (order.isCancelled) {
    return 'cancelled';
  }
  if (order.isDelivered) {
    return 'delivered';
  }
  return 'pending';
}

export function canCancelOrder(order: Pick<OrderDto, 'isCancelled' | 'isDelivered'>): boolean {
  return !order.isCancelled && !order.isDelivered;
}

export function formatOrderNumber(orderId: string): string {
  return orderId.slice(-8).toUpperCase();
}
