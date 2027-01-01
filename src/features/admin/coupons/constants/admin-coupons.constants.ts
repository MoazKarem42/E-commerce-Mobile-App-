import { DEFAULT_PAGE_LIMIT } from '@/constants/pagination';

export const ADMIN_COUPONS_ENDPOINTS = {
  LIST: '/coupons',
  BY_ID: (id: string) => `/coupons/${encodeURIComponent(id)}`,
} as const;

export const ADMIN_COUPONS_PAGINATION = {
  DEFAULT_LIMIT: DEFAULT_PAGE_LIMIT,
  SEARCH_DEBOUNCE_MS: 300,
} as const;

export const ADMIN_COUPONS_QUERY_TIMINGS = {
  STALE_TIME_MS: 5 * 60_000,
  GC_TIME_MS: 15 * 60_000,
} as const;

export const ADMIN_COUPON_VALIDATION = {
  CODE_MIN_LENGTH: 2,
  CODE_MAX_LENGTH: 50,
  DISCOUNT_MIN: 0,
  DISCOUNT_MAX: 100,
  EXPIRE_DATE_REGEX: /^\d{4}-\d{2}-\d{2}$/,
} as const;

export function isCouponActive(expire: string): boolean {
  const ts = new Date(expire).getTime();
  return !Number.isNaN(ts) && ts > Date.now();
}

export function isValidCalendarDate(dateStr: string): boolean {
  const trimmed = dateStr.trim();
  if (!ADMIN_COUPON_VALIDATION.EXPIRE_DATE_REGEX.test(trimmed)) {
    return false;
  }

  const parts = trimmed.split('-');
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);

  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return false;
  }

  const candidate = new Date(Date.UTC(year, month - 1, day));
  return (
    candidate.getUTCFullYear() === year &&
    candidate.getUTCMonth() === month - 1 &&
    candidate.getUTCDate() === day
  );
}

export function isCalendarDateInFuture(dateStr: string): boolean {
  if (!isValidCalendarDate(dateStr)) {
    return false;
  }

  const parts = dateStr.trim().split('-');
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);

  const endOfDayUtcMs = Date.UTC(year, month - 1, day, 23, 59, 59, 999);
  return endOfDayUtcMs > Date.now();
}

export function toExpireDateInput(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return '';
  }
  return parsed.toISOString().slice(0, 10);
}

export function toExpireIsoPayload(dateStr: string): string {
  return `${dateStr.trim()}T23:59:59.999Z`;
}
