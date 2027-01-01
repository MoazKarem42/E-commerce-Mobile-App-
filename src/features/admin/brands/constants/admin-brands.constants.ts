import { DEFAULT_PAGE_LIMIT } from '@/constants/pagination';

export const ADMIN_BRANDS_ENDPOINTS = {
  LIST: '/brands',
  BY_ID: (id: string) => `/brands/${encodeURIComponent(id)}`,
} as const;

export const ADMIN_BRANDS_PAGINATION = {
  DEFAULT_LIMIT: DEFAULT_PAGE_LIMIT,
  SEARCH_DEBOUNCE_MS: 300,
} as const;

export const ADMIN_BRANDS_QUERY_TIMINGS = {
  STALE_TIME_MS: 5 * 60_000,
  GC_TIME_MS: 15 * 60_000,
} as const;

export const ADMIN_BRAND_VALIDATION = {
  NAME_MIN_LENGTH: 2,
  NAME_MAX_LENGTH: 50,
} as const;
