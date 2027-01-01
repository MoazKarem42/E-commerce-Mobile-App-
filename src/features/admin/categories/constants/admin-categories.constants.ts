export const ADMIN_CATEGORIES_ENDPOINTS = {
  CATEGORIES: '/categories',
  CATEGORY_BY_ID: (id: string) => `/categories/${encodeURIComponent(id)}`,
  SUB_CATEGORIES: '/sub-categories',
  SUB_CATEGORY_BY_ID: (id: string) => `/sub-categories/${encodeURIComponent(id)}`,
} as const;

export const ADMIN_CATEGORIES_LIMITS = {
  NAME_MIN: 2,
  NAME_MAX: 50,
  PARENT_OPTIONS_LIMIT: 100,
  SEARCH_DEBOUNCE_MS: 300,
} as const;

export const ADMIN_CATEGORIES_QUERY_TIMINGS = {
  STALE_TIME_MS: 60_000,
  GC_TIME_MS: 10 * 60_000,
} as const;
