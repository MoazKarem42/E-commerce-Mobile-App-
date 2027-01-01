import { DEFAULT_PAGE_LIMIT } from '@/constants/pagination';

export const COUPONS_ENDPOINTS = {
  COUPONS: '/coupons',
  COUPON_BY_ID: (couponId: string) => `/coupons/${encodeURIComponent(couponId)}`,
  CART_COUPON: '/cart/coupon',
} as const;

export const COUPONS_DEFAULT_LIMIT = DEFAULT_PAGE_LIMIT;
export const COUPONS_STALE_TIME_MS = 5 * 60_000;
export const COUPON_EXPIRING_SOON_DAYS = 7;
export const COUPON_COPY_FEEDBACK_MS = 2500;

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function isCouponExpired(expire: string): boolean {
  const ts = new Date(expire).getTime();
  return Number.isNaN(ts) || ts <= Date.now();
}

export function isCouponExpiringSoon(expire: string): boolean {
  const ts = new Date(expire).getTime();
  if (Number.isNaN(ts)) {
    return false;
  }
  const remainingMs = ts - Date.now();
  return remainingMs > 0 && remainingMs <= COUPON_EXPIRING_SOON_DAYS * MS_PER_DAY;
}
