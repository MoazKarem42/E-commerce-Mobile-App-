import type { AppBadgeTone } from '@/components/ui/AppBadge';
import { DEFAULT_PAGE_LIMIT } from '@/constants/pagination';
import type { UserRole } from '@/features/auth/types/auth.types';

export const ADMIN_CUSTOMERS_ENDPOINTS = {
  LIST: '/admin/users',
  BY_ID: (id: string) => `/admin/users/${encodeURIComponent(id)}`,
  ROLE: (id: string) => `/admin/users/${encodeURIComponent(id)}/role`,
} as const;

export const ADMIN_CUSTOMERS_PAGINATION = {
  DEFAULT_LIMIT: DEFAULT_PAGE_LIMIT,
  SEARCH_DEBOUNCE_MS: 300,
} as const;

export const ADMIN_CUSTOMERS_QUERY_TIMINGS = {
  STALE_TIME_MS: 2 * 60_000,
  GC_TIME_MS: 10 * 60_000,
} as const;

export const ADMIN_CUSTOMER_VALIDATION = {
  NAME_MIN_LENGTH: 2,
  NAME_MAX_LENGTH: 20,
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE_REGEX: /^01[0125][0-9]{8}$/,
} as const;

export const ADMIN_CUSTOMER_ROLES: readonly UserRole[] = ['user', 'manager', 'admin'];

export const ADMIN_CUSTOMER_ROLE_LABEL_KEYS: Record<
  UserRole,
  'admin.customers.roles.user' | 'admin.customers.roles.manager' | 'admin.customers.roles.admin'
> = {
  user: 'admin.customers.roles.user',
  manager: 'admin.customers.roles.manager',
  admin: 'admin.customers.roles.admin',
};

export const ADMIN_CUSTOMER_ROLE_BADGE_TONES: Record<UserRole, AppBadgeTone> = {
  user: 'neutral',
  manager: 'info',
  admin: 'brandSubtle',
};
