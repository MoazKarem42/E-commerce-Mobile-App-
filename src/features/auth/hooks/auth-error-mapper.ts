import type { TFunction } from 'i18next';

import { normalizeApiError } from '@/api';
import { HTTP_STATUS } from '@/constants/api';

import type { AuthErrorContext } from '../types';

export interface MappedAuthError {
  message: string;
  isDeactivated: boolean;
  fieldErrors: Record<string, string>;
}

function toFieldErrorMap(
  fieldErrors?: { field: string; message: string }[],
): Record<string, string> {
  const result: Record<string, string> = {};
  if (!fieldErrors) {
    return result;
  }
  for (const item of fieldErrors) {
    if (item.field && item.message && !(item.field in result)) {
      result[item.field] = item.message;
    }
  }
  return result;
}

function mapFallbackErrorMessage(code: ReturnType<typeof normalizeApiError>['code'], t: TFunction) {
  switch (code) {
    case 'NETWORK_ERROR':
      return t('errors.network');
    case 'TIMEOUT_ERROR':
      return t('errors.timeout');
    case 'UNAUTHORIZED':
      return t('errors.unauthorized');
    case 'ACCOUNT_DEACTIVATED':
      return t('errors.accountDeactivated');
    case 'FORBIDDEN':
      return t('errors.forbidden');
    case 'NOT_FOUND':
      return t('errors.notFound');
    case 'CONFLICT':
      return t('errors.conflict');
    case 'VALIDATION_ERROR':
      return t('errors.validation');
    case 'RATE_LIMITED':
      return t('errors.rateLimited');
    case 'SERVER_ERROR':
      return t('errors.server');
    default:
      return t('auth.errors.generic');
  }
}

export function mapAuthApiError(
  error: unknown,
  t: TFunction,
  context: AuthErrorContext,
): MappedAuthError {
  const normalized = normalizeApiError(error);
  const fieldErrors = toFieldErrorMap(normalized.fieldErrors);

  if (normalized.code === 'ACCOUNT_DEACTIVATED') {
    return {
      message: t('auth.errors.accountDeactivated'),
      isDeactivated: true,
      fieldErrors,
    };
  }

  if (normalized.code === 'RATE_LIMITED') {
    return {
      message: t('auth.errors.rateLimited'),
      isDeactivated: false,
      fieldErrors,
    };
  }

  if (context === 'login') {
    if (normalized.code === 'UNAUTHORIZED') {
      return { message: t('auth.errors.invalidCredentials'), isDeactivated: false, fieldErrors };
    }
    if (normalized.code === 'NOT_FOUND') {
      return { message: t('auth.errors.emailNotFound'), isDeactivated: false, fieldErrors };
    }
  }

  if (context === 'register' && normalized.code === 'CONFLICT') {
    return { message: t('auth.errors.duplicateAccount'), isDeactivated: false, fieldErrors };
  }

  if (context === 'forgotPassword' && normalized.code === 'NOT_FOUND') {
    return { message: t('auth.errors.emailNotFound'), isDeactivated: false, fieldErrors };
  }

  if (context === 'otp') {
    if (normalized.code === 'NOT_FOUND') {
      return { message: t('auth.errors.noOtpRequest'), isDeactivated: false, fieldErrors };
    }
    if (
      normalized.code === 'VALIDATION_ERROR' ||
      normalized.statusCode === HTTP_STATUS.BAD_REQUEST
    ) {
      if (/expir/i.test(normalized.message)) {
        return { message: t('auth.errors.otpExpired'), isDeactivated: false, fieldErrors };
      }
      if (/invalid/i.test(normalized.message)) {
        return { message: t('auth.errors.invalidOtp'), isDeactivated: false, fieldErrors };
      }
    }
  }

  if (
    context === 'resetPassword' &&
    (normalized.code === 'VALIDATION_ERROR' || normalized.statusCode === HTTP_STATUS.BAD_REQUEST) &&
    /verify.*otp/i.test(normalized.message)
  ) {
    return { message: t('auth.errors.verifyOtpFirst'), isDeactivated: false, fieldErrors };
  }

  return {
    message: mapFallbackErrorMessage(normalized.code, t),
    isDeactivated: false,
    fieldErrors,
  };
}
