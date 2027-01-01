import { DEFAULT_PAGE_LIMIT, DEFAULT_PAGE_NUMBER } from '@/constants/pagination';

export const ADMIN_BLOGS_ENDPOINTS = {
  LIST: '/blogs',
  BY_ID: (id: string) => `/blogs/${encodeURIComponent(id)}`,
} as const;

export const ADMIN_BLOGS_PAGINATION = {
  INITIAL_PAGE: DEFAULT_PAGE_NUMBER,
  DEFAULT_LIMIT: DEFAULT_PAGE_LIMIT,
  CATEGORY_SEED_LIMIT: 100,
  SEARCH_DEBOUNCE_MS: 350,
} as const;

export const ADMIN_BLOGS_QUERY_TIMINGS = {
  STALE_TIME_MS: 60 * 1000,
  GC_TIME_MS: 10 * 60 * 1000,
} as const;

export const ADMIN_BLOG_VALIDATION = {
  TITLE_MIN_LENGTH: 3,
  TITLE_MAX_LENGTH: 150,
  DESCRIPTION_MIN_LENGTH: 10,
  CATEGORY_MIN_LENGTH: 2,
  CATEGORY_MAX_LENGTH: 50,
} as const;

export const ADMIN_BLOGS_ALL_CATEGORY_KEY = '__all__' as const;
export const ADMIN_BLOG_COVER_ASPECT: [number, number] = [16, 9];
