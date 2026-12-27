import i18n from '@/localization/i18n';
import { authTokenService } from '@/services/storage/auth-token.service';

import { type AppApiError, normalizeApiError } from './api-error';
import { axiosInstance } from './axios-instance';

export interface ApiInterceptorHandlers {
  onUnauthorized?: (error: AppApiError) => void;
  onAccountDeactivated?: (error: AppApiError) => void;
}

/**
 * Registers centralized request and response interceptors on `axiosInstance`.
 * Returns a teardown function to eject interceptors cleanly (important for HMR/tests).
 */
export function setupApiInterceptors(handlers: ApiInterceptorHandlers = {}): () => void {
  const requestId = axiosInstance.interceptors.request.use(async (config) => {
    const token = await authTokenService.getToken();

    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (!config.headers['Accept-Language']) {
      config.headers['Accept-Language'] = i18n.language || 'en';
    }

    return config;
  });

  const responseId = axiosInstance.interceptors.response.use(
    (response) => response,
    async (error: unknown) => {
      const normalizedError = normalizeApiError(error);

      if (normalizedError.code === 'UNAUTHORIZED') {
        await authTokenService.clearToken();
        handlers.onUnauthorized?.(normalizedError);
      } else if (normalizedError.code === 'ACCOUNT_DEACTIVATED') {
        await authTokenService.clearToken();
        handlers.onAccountDeactivated?.(normalizedError);
      }

      return Promise.reject(normalizedError);
    },
  );

  return () => {
    axiosInstance.interceptors.request.eject(requestId);
    axiosInstance.interceptors.response.eject(responseId);
  };
}
