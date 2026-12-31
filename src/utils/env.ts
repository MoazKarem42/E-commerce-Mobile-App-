import { API_CONSTANTS } from '@/constants/api';
import type { AppEnvConfig, AppEnvironment } from '@/types/env';

function parseAppEnv(value: string | undefined): AppEnvironment {
  if (value === 'staging' || value === 'production') {
    return value;
  }
  return 'development';
}

function parseTimeout(value: string | undefined): number {
  const parsed = Number(value);
  if (Number.isFinite(parsed) && parsed > 0) {
    return parsed;
  }
  return API_CONSTANTS.DEFAULT_TIMEOUT_MS;
}

function parseBoolean(value: string | undefined, fallback: boolean): boolean {
  if (value === 'true') {
    return true;
  }
  if (value === 'false') {
    return false;
  }
  return fallback;
}

export const env: AppEnvConfig = {
  apiBaseUrl: (process.env.EXPO_PUBLIC_API_BASE_URL ?? '').trim(),
  apiTimeoutMs: parseTimeout(process.env.EXPO_PUBLIC_API_TIMEOUT_MS),
  appEnv: parseAppEnv(process.env.EXPO_PUBLIC_APP_ENV),
  enableDevApiMock:
    __DEV__ &&
    parseBoolean(
      process.env.EXPO_PUBLIC_ENABLE_DEV_API_MOCK,
      !(process.env.EXPO_PUBLIC_API_BASE_URL ?? '').trim(),
    ),
};
