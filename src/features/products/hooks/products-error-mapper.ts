import type { TFunction } from 'i18next';

import { normalizeApiError } from '@/api';

import type { ProductsErrorContext } from '../types';

export interface MappedProductsError {
  message: string;
  isNotFound: boolean;
  isRetryable: boolean;
}

function mapFallbackMessage(
  code: ReturnType<typeof normalizeApiError>['code'],
  t: TFunction,
  context: ProductsErrorContext,
): string {
  switch (code) {
    case 'NETWORK_ERROR':
      return t('errors.network');
    case 'TIMEOUT_ERROR':
      return t('errors.timeout');
    case 'UNAUTHORIZED':
      return t('errors.unauthorized');
    case 'FORBIDDEN':
      return t('errors.forbidden');
    case 'NOT_FOUND':
      return context === 'detail' ? t('productDetails.notFoundSubtitle') : t('errors.notFound');
    case 'RATE_LIMITED':
      return t('errors.rateLimited');
    case 'SERVER_ERROR':
      return t('errors.server');
    default:
      return context === 'detail' ? t('productDetails.errorTitle') : t('products.errorTitle');
  }
}

export function mapProductsApiError(
  error: unknown,
  t: TFunction,
  context: ProductsErrorContext,
): MappedProductsError {
  const normalized = normalizeApiError(error);
  const isNotFound = normalized.code === 'NOT_FOUND';

  return {
    message: mapFallbackMessage(normalized.code, t, context),
    isNotFound,
    isRetryable: normalized.isRetryable,
  };
}
