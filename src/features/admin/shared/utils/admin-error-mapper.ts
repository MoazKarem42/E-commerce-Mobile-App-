import type { TFunction } from 'i18next';

import { normalizeApiError } from '@/api';
import { HTTP_STATUS } from '@/constants/api';

const PAYLOAD_TOO_LARGE_STATUS = 413;

export interface MappedAdminError {
  message: string;
  isForbidden: boolean;
  isConflict: boolean;
  isNotFound: boolean;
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
      return t('admin.errors.forbidden');
    case 'NOT_FOUND':
      return t('admin.errors.notFound');
    case 'CONFLICT':
      return t('admin.errors.conflict');
    case 'VALIDATION_ERROR':
      return t('errors.validation');
    case 'RATE_LIMITED':
      return t('errors.rateLimited');
    case 'SERVER_ERROR':
      return t('errors.server');
    default:
      return t('admin.errors.generic');
  }
}

export function mapAdminError(error: unknown, t: TFunction): MappedAdminError {
  const normalized = normalizeApiError(error);
  const fieldErrors = toFieldErrorMap(normalized.fieldErrors);

  if (normalized.statusCode === PAYLOAD_TOO_LARGE_STATUS) {
    return {
      message: t('admin.errors.payloadTooLarge'),
      isForbidden: false,
      isConflict: false,
      isNotFound: false,
      isPayloadTooLarge: true,
      fieldErrors,
    };
  }

  if (normalized.code === 'FORBIDDEN') {
    return {
      message: normalized.message || t('admin.errors.forbidden'),
      isForbidden: true,
      isConflict: false,
      isNotFound: false,
      isPayloadTooLarge: false,
      fieldErrors,
    };
  }

  if (normalized.code === 'CONFLICT') {
    return {
      message: normalized.message || t('admin.errors.conflict'),
      isForbidden: false,
      isConflict: true,
      isNotFound: false,
      isPayloadTooLarge: false,
      fieldErrors,
    };
  }

  if (normalized.code === 'NOT_FOUND') {
    return {
      message: normalized.message || t('admin.errors.notFound'),
      isForbidden: false,
      isConflict: false,
      isNotFound: true,
      isPayloadTooLarge: false,
      fieldErrors,
    };
  }

  if (normalized.code === 'VALIDATION_ERROR' || normalized.statusCode === HTTP_STATUS.BAD_REQUEST) {
    return {
      message: normalized.message || t('errors.validation'),
      isForbidden: false,
      isConflict: false,
      isNotFound: false,
      isPayloadTooLarge: false,
      fieldErrors,
    };
  }

  return {
    message: mapFallbackErrorMessage(normalized.code, t),
    isForbidden: false,
    isConflict: false,
    isNotFound: false,
    isPayloadTooLarge: false,
    fieldErrors,
  };
}
