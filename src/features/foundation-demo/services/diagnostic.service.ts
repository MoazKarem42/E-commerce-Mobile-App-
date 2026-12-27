import { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from 'axios';

import { axiosInstance } from '@/api';
import { env } from '@/utils/env';

import type { DiagnosticResult, DiagnosticScenario } from '../types/diagnostic.types';

/**
 * Explicitly identified DEVELOPMENT-ONLY Axios adapter.
 *
 * Why this exists:
 * - This repository does not currently contain a live backend service.
 * - Routing through a custom Axios adapter exercises the REAL `axiosInstance`,
 *   REAL request interceptor (JWT + Accept-Language injection),
 *   REAL response interceptor (error normalization, 401 vs 403-deactivated handling),
 *   and REAL TanStack Query cache/loading/retry pipeline without inventing fake e-commerce data.
 */
function createDevOnlyMockAdapter(scenario: DiagnosticScenario): AxiosAdapter {
  return async (config: InternalAxiosRequestConfig) => {
    await new Promise((resolve) => setTimeout(resolve, 450));

    const authHeader = config.headers?.Authorization;
    const acceptLanguage = String(config.headers?.['Accept-Language'] ?? 'en');

    if (scenario === 'network') {
      throw new AxiosError('Network Error (DEV-ONLY MOCK)', 'ERR_NETWORK', config, {}, undefined);
    }

    if (scenario === 'unauthorized') {
      throw new AxiosError(
        'Request failed with status code 401',
        AxiosError.ERR_BAD_REQUEST,
        config,
        {},
        {
          status: 401,
          statusText: 'Unauthorized',
          headers: {},
          config,
          data: {
            code: 'TOKEN_EXPIRED',
            message: '[DEV MOCK] Simulated expired JWT response (401).',
          },
        },
      );
    }

    if (scenario === 'deactivated') {
      throw new AxiosError(
        'Request failed with status code 403',
        AxiosError.ERR_BAD_REQUEST,
        config,
        {},
        {
          status: 403,
          statusText: 'Forbidden',
          headers: {},
          config,
          data: {
            code: 'ACCOUNT_DEACTIVATED',
            isDeactivated: true,
            message: '[DEV MOCK] Simulated deactivated account response (403).',
          },
        },
      );
    }

    const payload: DiagnosticResult = {
      source: 'dev-only-mock',
      endpoint: '/__dev-mock__/foundation-health',
      checkedAt: new Date().toISOString(),
      acceptLanguage,
      authHeaderAttached: Boolean(authHeader),
      note: 'Executed through real axiosInstance + request/response interceptors (dev-only mock).',
    };

    return {
      data: payload,
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    };
  };
}

export async function fetchFoundationDiagnostic(
  scenario: DiagnosticScenario,
): Promise<DiagnosticResult> {
  if (env.enableDevApiMock || !env.apiBaseUrl) {
    const response = await axiosInstance.get<DiagnosticResult>('/__dev-mock__/foundation-health', {
      adapter: createDevOnlyMockAdapter(scenario),
    });
    return response.data;
  }

  // When a real backend base URL is configured and dev mock is disabled,
  // perform a real GET request against the configured base URL root.
  const response = await axiosInstance.get<unknown>('/');
  return {
    source: 'configured-api',
    endpoint: env.apiBaseUrl,
    checkedAt: new Date().toISOString(),
    acceptLanguage: String(response.config.headers?.['Accept-Language'] ?? 'en'),
    authHeaderAttached: Boolean(response.config.headers?.Authorization),
    note: `HTTP ${response.status} from configured EXPO_PUBLIC_API_BASE_URL.`,
  };
}
