import type { TFunction } from 'i18next';

import { normalizeApiError } from '@/api';

import type { MappedCheckoutError } from '../types';

export function mapCheckoutError(error: unknown, t: TFunction): MappedCheckoutError {
  const normalized = normalizeApiError(error);
  const rawMessage = normalized.message ?? '';

  if (/your cart is empty|cart is empty/i.test(rawMessage)) {
    return {
      message: t('checkout.emptyCartSubtitle'),
      isStockError: false,
      isCartEmpty: true,
      isPaymobError: false,
      isAlreadyPaid: false,
    };
  }

  if (/not enough stock/i.test(rawMessage)) {
    return {
      message: t('checkout.stockError'),
      isStockError: true,
      isCartEmpty: false,
      isPaymobError: false,
      isAlreadyPaid: false,
    };
  }

  if (/address not found/i.test(rawMessage)) {
    return {
      message: t('checkout.addressNotFound'),
      isStockError: false,
      isCartEmpty: false,
      isPaymobError: false,
      isAlreadyPaid: false,
    };
  }

  if (/no longer exists/i.test(rawMessage)) {
    return {
      message: t('checkout.productUnavailable'),
      isStockError: false,
      isCartEmpty: false,
      isPaymobError: false,
      isAlreadyPaid: false,
    };
  }

  if (/already paid/i.test(rawMessage)) {
    return {
      message: t('checkout.alreadyPaidError'),
      isStockError: false,
      isCartEmpty: false,
      isPaymobError: false,
      isAlreadyPaid: true,
    };
  }

  if (/paymob/i.test(rawMessage)) {
    return {
      message: t('checkout.paymobError'),
      isStockError: false,
      isCartEmpty: false,
      isPaymobError: true,
      isAlreadyPaid: false,
    };
  }

  if (/postal\s?code/i.test(rawMessage)) {
    return {
      message: t('checkout.missingPostalCodeBanner'),
      isStockError: false,
      isCartEmpty: false,
      isPaymobError: false,
      isAlreadyPaid: false,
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
    case 'FORBIDDEN':
      message = t('errors.forbidden');
      break;
    case 'RATE_LIMITED':
      message = t('errors.rateLimited');
      break;
    case 'SERVER_ERROR':
      message = t('errors.server');
      break;
    default:
      message = t('checkout.submitError');
      break;
  }

  return {
    message,
    isStockError: false,
    isCartEmpty: false,
    isPaymobError: false,
    isAlreadyPaid: false,
  };
}
