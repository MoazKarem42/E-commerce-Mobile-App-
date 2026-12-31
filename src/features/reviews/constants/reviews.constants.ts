import { DEFAULT_PAGE_LIMIT } from '@/constants/pagination';

export const REVIEWS_ENDPOINTS = {
  REVIEWS: '/reviews',
  REVIEW_BY_ID: (reviewId: string) => `/reviews/${encodeURIComponent(reviewId)}`,
} as const;

export const REVIEWS_LIMITS = {
  PAGE_LIMIT: DEFAULT_PAGE_LIMIT,
  RATING_MIN: 1,
  RATING_MAX: 5,
  COMMENT_MIN: 3,
  COMMENT_MAX: 500,
  STALE_TIME_MS: 1000 * 60 * 2,
  GC_TIME_MS: 1000 * 60 * 15,
} as const;
