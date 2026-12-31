import type { TFunction } from 'i18next';

import { normalizeApiError } from '@/api';
import { HTTP_STATUS } from '@/constants/api';

export interface MappedContentError {
  message: string;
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
      return t('content.contact.submitError');
  }
}

export function mapContentApiError(error: unknown, t: TFunction): MappedContentError {
  const normalized = normalizeApiError(error);
  const fieldErrors = toFieldErrorMap(normalized.fieldErrors);

  if (normalized.code === 'VALIDATION_ERROR' || normalized.statusCode === HTTP_STATUS.BAD_REQUEST) {
    return {
      message: normalized.message || t('errors.validation'),
      fieldErrors,
    };
  }

  return {
    message: mapFallbackMessage(normalized.code, t),
    fieldErrors,
  };
}
