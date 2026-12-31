import { DEFAULT_PAGE_LIMIT } from '@/constants/pagination';

export const PRODUCTS_ENDPOINTS = {
  PRODUCTS: '/products',
  PRODUCT_BY_ID: (id: string) => `/products/${encodeURIComponent(id)}`,
  REVIEWS: '/reviews',
} as const;

export const PRODUCTS_DEFAULTS = {
  PAGE_LIMIT: DEFAULT_PAGE_LIMIT,
  RELATED_LIMIT: 6,
  REVIEWS_PREVIEW_LIMIT: 3,
  LOW_STOCK_THRESHOLD: 5,
  DESCRIPTION_COLLAPSE_LENGTH: 220,
  RELATED_CARD_WIDTH: 176,
  GALLERY_HEIGHT: 288,
  SEARCH_DEBOUNCE_MS: 300,
  STALE_TIME_LIST_MS: 2 * 60_000,
  STALE_TIME_DETAIL_MS: 60_000,
  STALE_TIME_REVIEWS_MS: 2 * 60_000,
  GC_TIME_MS: 15 * 60_000,
} as const;

export const COLOR_HEX_MAP: Readonly<Record<string, string>> = {
  black: '#111111',
  white: '#F8F9FA',
  silver: '#C0C0C0',
  gray: '#808080',
  grey: '#808080',
  red: '#DC2626',
  blue: '#2563EB',
  navy: '#1E3A8A',
  green: '#16A34A',
  gold: '#D4AF37',
  yellow: '#EAB308',
  pink: '#EC4899',
  purple: '#7C3AED',
  orange: '#EA580C',
  brown: '#78350F',
  beige: '#D6C7B2',
  cream: '#FFFDD0',
  titanium: '#8E8D8A',
  graphite: '#3B3F46',
  midnight: '#1E293B',
  milk: '#F2F0EB',
};
