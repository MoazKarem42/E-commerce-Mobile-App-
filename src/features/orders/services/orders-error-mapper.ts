import type { TFunction } from 'i18next';

import { normalizeApiError } from '@/api';

import type { MappedOrdersError } from '../types';

export function mapOrdersError(error: unknown, t: TFunction): MappedOrdersError {
  const normalized = normalizeApiError(error);
  const rawMessage = normalized.message ?? '';

  if (normalized.code === 'NOT_FOUND' || /order not found/i.test(rawMessage)) {
    return {
      message: t('orders.notFound'),
      isNotFound: true,
      isAlreadyCancelled: false,
      isDelivered: false,
    };
  }

  if (/already cancelled/i.test(rawMessage)) {
    return {
      message: normalized.message || t('errors.validation'),
      isNotFound: false,
      isAlreadyCancelled: true,
      isDelivered: false,
    };
  }

  if (/cannot cancel a delivered order|delivered order/i.test(rawMessage)) {
    return {
      message: normalized.message || t('errors.validation'),
      isNotFound: false,
      isAlreadyCancelled: false,
      isDelivered: true,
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
    case 'CONFLICT':
      message = t('errors.conflict');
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
    isNotFound: false,
    isAlreadyCancelled: false,
    isDelivered: false,
  };
}
