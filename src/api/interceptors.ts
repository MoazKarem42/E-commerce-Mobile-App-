import { isAxiosError } from 'axios';

import i18n from '@/localization/i18n';
import { authTokenService } from '@/services/storage/auth-token.service';

import { type AppApiError, normalizeApiError } from './api-error';
import { axiosInstance } from './axios-instance';

const PUBLIC_AUTH_PATHS = [
  '/auth/login',
  '/auth/register',
  '/auth/forget-password',
  '/auth/verify-otp',
  '/auth/reset-password',
] as const;

const CREDENTIAL_401_PATHS = [...PUBLIC_AUTH_PATHS, '/users/change_password'] as const;

function matchesEndpointPath(url: string | undefined, paths: readonly string[]): boolean {
  if (!url) {
    return false;
  }

  const withoutQuery = url.split('?')[0] ?? '';
  let pathname = withoutQuery;
  if (/^https?:\/\//i.test(withoutQuery)) {
    try {
      pathname = new URL(withoutQuery).pathname;
    } catch {
      pathname = withoutQuery;
    }
  }

  const normalized = pathname.replace(/\/+$/, '');
  return paths.some((path) => normalized === path || normalized.endsWith(path));
}

export interface ApiInterceptorHandlers {
  onUnauthorized?: (error: AppApiError) => void;
  onAccountDeactivated?: (error: AppApiError) => void;
}

export function setupApiInterceptors(handlers: ApiInterceptorHandlers = {}): () => void {
  const requestId = axiosInstance.interceptors.request.use(async (config) => {
    const isPublicAuthRequest =
      Boolean(config.skipAuthHeader) || matchesEndpointPath(config.url, PUBLIC_AUTH_PATHS);

    if (!isPublicAuthRequest) {
      const token = await authTokenService.getToken();
      if (token && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    if (!config.headers['Accept-Language']) {
      config.headers['Accept-Language'] = i18n.language || 'en';
    }

    // Let Axios/fetch generate the multipart boundary automatically for FormData uploads.
    if (config.data instanceof FormData && config.headers) {
      if (typeof config.headers.delete === 'function') {
        config.headers.delete('Content-Type');
      } else {
        delete config.headers['Content-Type'];
      }
    }

    return config;
  });

  const responseId = axiosInstance.interceptors.response.use(
    (response) => response,
    async (error: unknown) => {
      const config = isAxiosError(error) ? error.config : undefined;
      const skipHandlers = Boolean(config?.skipAuthHandlers);
      const isPublicAuthRequest = matchesEndpointPath(config?.url, PUBLIC_AUTH_PATHS);
      const isCredential401Request = matchesEndpointPath(config?.url, CREDENTIAL_401_PATHS);
      const normalizedError = normalizeApiError(error);

      if (normalizedError.code === 'UNAUTHORIZED') {
        if (!skipHandlers && !isCredential401Request) {
          await authTokenService.clearToken();
          handlers.onUnauthorized?.(normalizedError);
        }
      } else if (normalizedError.code === 'ACCOUNT_DEACTIVATED') {
        if (!skipHandlers && !isPublicAuthRequest) {
          await authTokenService.clearToken();
          handlers.onAccountDeactivated?.(normalizedError);
        }
      }

      return Promise.reject(normalizedError);
    },
  );

  return () => {
    axiosInstance.interceptors.request.eject(requestId);
    axiosInstance.interceptors.response.eject(responseId);
  };
}
