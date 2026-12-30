import type { TFunction } from 'i18next';

import { normalizeApiError } from '@/api';
import { HTTP_STATUS } from '@/constants/api';

import type { ProfileErrorContext } from '../types';

const PAYLOAD_TOO_LARGE_STATUS = 413;

export interface MappedProfileError {
  message: string;
  isConflict: boolean;
  isInvalidCurrentPassword: boolean;
  isPayloadTooLarge: boolean;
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

function mapFallbackMessage(code: ReturnType<typeof normalizeApiError>['code'], t: TFunction) {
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
      return t('errors.unknown');
  }
}

export function mapProfileApiError(
  error: unknown,
  t: TFunction,
  context: ProfileErrorContext,
): MappedProfileError {
  const normalized = normalizeApiError(error);
  const fieldErrors = toFieldErrorMap(normalized.fieldErrors);

  if (normalized.statusCode === PAYLOAD_TOO_LARGE_STATUS) {
    return {
      message: normalized.message || t('errors.validation'),
      isConflict: false,
      isInvalidCurrentPassword: false,
      isPayloadTooLarge: true,
      fieldErrors,
    };
  }

  if (context === 'changePassword' && normalized.code === 'UNAUTHORIZED') {
    const message = normalized.message || t('errors.unauthorized');
    return {
      message,
      isConflict: false,
      isInvalidCurrentPassword: true,
      isPayloadTooLarge: false,
      fieldErrors: {
        ...fieldErrors,
        password: fieldErrors.password ?? message,
      },
    };
  }

  if (context === 'updateProfile' && normalized.code === 'CONFLICT') {
    const message = normalized.message || t('errors.conflict');
    const nextFieldErrors = { ...fieldErrors };
    if (/phone/i.test(message) && !nextFieldErrors.phone) {
      nextFieldErrors.phone = message;
    }
    return {
      message,
      isConflict: true,
      isInvalidCurrentPassword: false,
      isPayloadTooLarge: false,
      fieldErrors: nextFieldErrors,
    };
  }

  if (normalized.code === 'VALIDATION_ERROR' || normalized.statusCode === HTTP_STATUS.BAD_REQUEST) {
    return {
      message: normalized.message || t('errors.validation'),
      isConflict: false,
      isInvalidCurrentPassword: false,
      isPayloadTooLarge: false,
      fieldErrors,
    };
  }

  return {
    message: mapFallbackMessage(normalized.code, t),
    isConflict: normalized.code === 'CONFLICT',
    isInvalidCurrentPassword: false,
    isPayloadTooLarge: false,
    fieldErrors,
  };
}
