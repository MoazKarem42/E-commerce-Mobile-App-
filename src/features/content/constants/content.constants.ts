export const CONTENT_ENDPOINTS = {
  ABOUT: '/about',
  FAQS: '/faqs',
  CONTACT: '/contact',
  SETTINGS: '/settings',
} as const;

export const CONTENT_QUERY_TIMING = {
  STALE_TIME_MS: 10 * 60 * 1000,
  GC_TIME_MS: 30 * 60 * 1000,
} as const;

export const CONTACT_LIMITS = {
  NAME_MIN: 2,
  NAME_MAX: 100,
  SUBJECT_MAX: 150,
  MESSAGE_MIN: 5,
  MESSAGE_MAX: 1000,
  TEXT_AREA_MIN_HEIGHT: 108,
} as const;

export const CONTENT_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
