import { CONTENT_QUERY_TIMING } from '@/features/content/constants';

export const ADMIN_SETTINGS_ENDPOINTS = {
  SETTINGS: '/settings',
} as const;

export const ADMIN_SETTINGS_QUERY_TIMING = {
  STALE_TIME_MS: CONTENT_QUERY_TIMING.STALE_TIME_MS,
  GC_TIME_MS: CONTENT_QUERY_TIMING.GC_TIME_MS,
} as const;

export const STORE_SETTINGS_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const APP_VERSION_FALLBACK = '1.0.0';

export const STORE_SETTINGS_EMPTY_VALUES = {
  email: '',
  phone: '',
  address: '',
  storeDays: '',
  workingHours: '',
} as const;
