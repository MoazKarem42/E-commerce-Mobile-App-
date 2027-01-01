import { DEFAULT_PAGE_LIMIT } from '@/constants/pagination';

export const ADMIN_REVIEWS_ENDPOINTS = {
  LIST: '/reviews',
  BY_ID: (id: string) => `/reviews/${encodeURIComponent(id)}`,
} as const;

export const ADMIN_REVIEWS_PAGINATION = {
  DEFAULT_LIMIT: DEFAULT_PAGE_LIMIT,
  LOOKUP_LIMIT: 100,
} as const;

export const ADMIN_REVIEWS_QUERY_TIMINGS = {
  STALE_TIME_MS: 2 * 60_000,
  LOOKUP_STALE_TIME_MS: 5 * 60_000,
  GC_TIME_MS: 15 * 60_000,
} as const;

export const ADMIN_REVIEWS_UI = {
  SHORT_ID_LENGTH: 6,
  COMMENT_PREVIEW_LINES: 3,
} as const;
