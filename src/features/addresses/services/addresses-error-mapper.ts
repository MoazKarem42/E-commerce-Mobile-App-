import type { TFunction } from 'i18next';

import { normalizeApiError } from '@/api';
import { HTTP_STATUS } from '@/constants/api';

import type { MappedAddressesError } from '../types';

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

export function mapAddressesError(error: unknown, t: TFunction): MappedAddressesError {
  const normalized = normalizeApiError(error);
  const fieldErrors = toFieldErrorMap(normalized.fieldErrors);
  const rawMessage = normalized.message ?? '';

  if (
    normalized.code === 'CONFLICT' ||
    normalized.statusCode === HTTP_STATUS.CONFLICT ||
    /already have an address with this alias|duplicate.*alias/i.test(rawMessage)
  ) {
    return {
      message: rawMessage || t('errors.conflict'),
      isDuplicateAlias: true,
      isNotFound: false,
      fieldErrors,
    };
  }

  if (normalized.code === 'NOT_FOUND' || /address not found/i.test(rawMessage)) {
    return {
      message: t('addresses.form.notFound'),
      isDuplicateAlias: false,
      isNotFound: true,
      fieldErrors,
    };
  }

  let message: string;
  switch (normalized.code) {
    case 'NETWORK_ERROR':
      message = t('errors.network');
      break;
    case 'TIMEOUT_ERROR':
      message = t('errors.timeout');
      break;
    case 'UNAUTHORIZED':
      message = t('errors.unauthorized');
      break;
    case 'ACCOUNT_DEACTIVATED':
      message = t('errors.accountDeactivated');
      break;
    case 'FORBIDDEN':
      message = t('errors.forbidden');
      break;
    case 'VALIDATION_ERROR':
      message = t('errors.validation');
      break;
    case 'RATE_LIMITED':
      message = t('errors.rateLimited');
      break;
    case 'SERVER_ERROR':
      message = t('errors.server');
      break;
    default:
      message = t('errors.unknown');
      break;
  }

  return {
    message,
    isDuplicateAlias: false,
    isNotFound: false,
    fieldErrors,
  };
}
