export const CATEGORIES_ENDPOINTS = {
  LIST: '/categories',
  BY_ID: (id: string) => `/categories/${encodeURIComponent(id)}`,
  SUB_CATEGORIES: '/sub-categories',
} as const;

export const CATEGORIES_QUERY_TIMINGS = {
  STALE_TIME_MS: 10 * 60_000,
  GC_TIME_MS: 30 * 60_000,
} as const;

export const CATEGORIES_PAGINATION = {
  DEFAULT_LIMIT: 20,
  HUB_CATEGORIES_LIMIT: 20,
  HUB_SUBCATEGORIES_LIMIT: 30,
  HUB_BRANDS_LIMIT: 9,
  SEARCH_DEBOUNCE_MS: 300,
} as const;
