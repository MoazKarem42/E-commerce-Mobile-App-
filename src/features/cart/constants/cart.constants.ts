import type { CartSummary } from '../types';

export const EMPTY_CART: CartSummary = {
  id: null,
  items: [],
  totalCartPrice: 0,
  totalPriceAfterDiscount: null,
  couponId: null,
  totalQuantity: 0,
  isEmpty: true,
};

export const CART_STALE_TIME_MS = 30_000;

export const CART_ENDPOINTS = {
  BASE: '/cart',
  ITEM: (itemId: string) => `/cart/items/${encodeURIComponent(itemId)}`,
} as const;
