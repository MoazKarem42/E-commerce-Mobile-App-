import { create } from 'axios';

import { env } from '@/utils/env';

declare module 'axios' {
  export interface AxiosRequestConfig {
    skipAuthHeader?: boolean;
    skipAuthHandlers?: boolean;
  }

  export interface InternalAxiosRequestConfig {
    skipAuthHeader?: boolean;
    skipAuthHandlers?: boolean;
  }
}

export const axiosInstance = create({
  baseURL: env.apiBaseUrl.replace(/\/+$/, '') || undefined,
  timeout: env.apiTimeoutMs,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});
