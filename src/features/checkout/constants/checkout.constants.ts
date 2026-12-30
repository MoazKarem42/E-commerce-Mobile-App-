import type { CheckoutAddressDto } from '../types';

export const CHECKOUT_ENDPOINTS = {
  ADDRESSES: '/addresses',
  ORDERS: '/orders',
  ORDER_BY_ID: (orderId: string) => `/orders/${encodeURIComponent(orderId)}`,
  PAY_ORDER: (orderId: string) => `/orders/${encodeURIComponent(orderId)}/pay`,
} as const;

export const CHECKOUT_SHIPPING_PRICE = 50;
export const CHECKOUT_TAX_PRICE = 0;
export const CHECKOUT_REQUEST_TIMEOUT_MS = 30_000;
export const PAYMENT_POLL_INTERVAL_MS = 2_000;
export const PAYMENT_POLL_MAX_ATTEMPTS = 6;
export const ADDRESSES_STALE_TIME_MS = 5 * 60_000;
export const ORDER_DETAIL_STALE_TIME_MS = 15_000;

export function hasValidPostalCode(address: CheckoutAddressDto): boolean {
  return Boolean(address.postalCode?.trim());
}

export function formatOrderReference(orderId: string): string {
  return orderId.slice(-8).toUpperCase();
}
