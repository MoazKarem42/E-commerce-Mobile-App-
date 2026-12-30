import type { TFunction } from 'i18next';

import { normalizeApiError } from '@/api';
import { HTTP_STATUS } from '@/constants/api';

import type { ReviewsErrorContext } from '../types';

export interface MappedReviewsError {
  message: string;
  isAlreadyReviewed: boolean;
  isForbidden: boolean;
  isNotFound: boolean;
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

export function mapReviewsApiError(
  error: unknown,
  t: TFunction,
  context: ReviewsErrorContext,
): MappedReviewsError {
  const normalized = normalizeApiError(error);
  const fieldErrors = toFieldErrorMap(normalized.fieldErrors);

  if (context === 'create' && normalized.code === 'CONFLICT') {
    return {
      message: t('reviews.alreadyReviewed'),
      isAlreadyReviewed: true,
      isForbidden: false,
      isNotFound: false,
      fieldErrors,
    };
  }

  if (normalized.code === 'FORBIDDEN') {
    return {
      message: normalized.message || t('errors.forbidden'),
      isAlreadyReviewed: false,
      isForbidden: true,
      isNotFound: false,
      fieldErrors,
    };
  }

  if (normalized.code === 'NOT_FOUND') {
    return {
      message: normalized.message || t('errors.notFound'),
      isAlreadyReviewed: false,
      isForbidden: false,
      isNotFound: true,
      fieldErrors,
    };
  }

  if (normalized.code === 'VALIDATION_ERROR' || normalized.statusCode === HTTP_STATUS.BAD_REQUEST) {
    return {
      message: normalized.message || t('errors.validation'),
      isAlreadyReviewed: false,
      isForbidden: false,
      isNotFound: false,
      fieldErrors,
    };
  }

  return {
    message: mapFallbackMessage(normalized.code, t),
    isAlreadyReviewed: normalized.code === 'CONFLICT',
    isForbidden: false,
    isNotFound: false,
    fieldErrors,
  };
}
