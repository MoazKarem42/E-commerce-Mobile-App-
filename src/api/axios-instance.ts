import { create } from 'axios';

import { env } from '@/utils/env';

/**
 * Centralized Axios client used across all feature API services.
 * Interceptors (JWT injection, Accept-Language, error normalization, auth lifecycle)
 * are attached once via `setupApiInterceptors` during app bootstrap.
 */
export const axiosInstance = create({
  baseURL: env.apiBaseUrl || undefined,
  timeout: env.apiTimeoutMs,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});
