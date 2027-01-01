import { DEFAULT_PAGE_LIMIT } from '@/constants/pagination';

export const ADMIN_PRODUCTS_ENDPOINTS = {
  LIST: '/products',
  BY_ID: (id: string) => `/products/${encodeURIComponent(id)}`,
} as const;

export const ADMIN_PRODUCTS_DEFAULTS = {
  PAGE_LIMIT: DEFAULT_PAGE_LIMIT,
  LOOKUP_LIMIT: 100,
  MAX_GALLERY_IMAGES: 5,
  TITLE_MIN_LENGTH: 2,
  TITLE_MAX_LENGTH: 50,
  MIN_PRICE: 1,
  MIN_QUANTITY: 0,
  LOW_STOCK_THRESHOLD: 5,
  SEARCH_DEBOUNCE_MS: 300,
  STALE_TIME_LIST_MS: 60_000,
  STALE_TIME_DETAIL_MS: 30_000,
  STALE_TIME_LOOKUP_MS: 2 * 60_000,
  GC_TIME_MS: 10 * 60_000,
  SKELETON_COUNT: 5,
} as const;

export const ADMIN_PRODUCT_COLOR_PRESETS = [
  'Black',
  'White',
  'Silver',
  'Gray',
  'Red',
  'Blue',
  'Green',
  'Gold',
] as const;

export const ADMIN_PRODUCT_FORM_FIELDS = new Set([
  'title',
  'description',
  'price',
  'priceAfterDiscount',
  'quantity',
  'category',
  'subCategory',
  'brand',
  'availableColors',
  'imageCover',
  'images',
]);
