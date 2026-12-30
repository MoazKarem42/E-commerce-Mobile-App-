export const BRANDS_ENDPOINTS = {
  LIST: '/brands',
  BY_ID: (id: string) => `/brands/${encodeURIComponent(id)}`,
} as const;

export const BRANDS_QUERY_TIMINGS = {
  STALE_TIME_MS: 10 * 60_000,
  GC_TIME_MS: 30 * 60_000,
} as const;

export const BRANDS_PAGINATION = {
  DEFAULT_LIMIT: 24,
  SEARCH_DEBOUNCE_MS: 300,
} as const;
