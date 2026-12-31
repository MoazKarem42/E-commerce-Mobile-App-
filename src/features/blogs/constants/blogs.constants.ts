import {
  DEFAULT_END_REACHED_THRESHOLD,
  DEFAULT_PAGE_LIMIT,
  DEFAULT_PAGE_NUMBER,
} from '@/constants/pagination';

export const BLOGS_ENDPOINTS = {
  LIST: '/blogs',
  DETAIL: (idOrSlug: string) => `/blogs/${encodeURIComponent(idOrSlug)}`,
} as const;

export const BLOGS_PAGINATION = {
  INITIAL_PAGE: DEFAULT_PAGE_NUMBER,
  DEFAULT_LIMIT: DEFAULT_PAGE_LIMIT,
  END_REACHED_THRESHOLD: DEFAULT_END_REACHED_THRESHOLD,
  SEARCH_DEBOUNCE_MS: 350,
} as const;

export const BLOGS_QUERY_TIMING = {
  STALE_TIME_MS: 5 * 60 * 1000,
  DETAIL_STALE_TIME_MS: 10 * 60 * 1000,
  GC_TIME_MS: 15 * 60 * 1000,
} as const;

export const BLOGS_LAYOUT = {
  CARD_COVER_HEIGHT: 160,
  DETAIL_HERO_HEIGHT: 192,
  FILTER_CHIP_MIN_HEIGHT: 36,
} as const;

export const BLOGS_ALL_CATEGORY_KEY = '__all__' as const;
