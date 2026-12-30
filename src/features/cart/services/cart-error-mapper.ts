import type { TFunction } from 'i18next';

import { normalizeApiError } from '@/api';

import type { MappedCartError } from '../types';

export function mapCartError(error: unknown, t: TFunction): MappedCartError {
  const normalized = normalizeApiError(error);
  const lower = normalized.message.toLowerCase();

  if (lower.includes('not enough stock')) {
    return {
      message: t('cart.insufficientStock'),
      isStockError: true,
      isColorError: false,
      isNotFound: false,
    };
  }

  if (lower.includes('this color is not available')) {
    return {
      message: t('cart.colorUnavailable'),
      isStockError: false,
      isColorError: true,
      isNotFound: false,
    };
  }

  if (lower.includes('item not found in cart') || lower.includes('cart not found')) {
    return {
      message: t('cart.itemNotFound'),
      isStockError: false,
      isColorError: false,
      isNotFound: true,
    };
  }

  if (lower.includes('cart is empty')) {
    return {
      message: t('cart.cartEmptyError'),
      isStockError: false,
      isColorError: false,
      isNotFound: false,
    };
  }

  if (normalized.code === 'NETWORK_ERROR') {
    return {
      message: t('errors.network'),
      isStockError: false,
      isColorError: false,
      isNotFound: false,
    };
  }

  if (normalized.code === 'TIMEOUT_ERROR') {
    return {
      message: t('errors.timeout'),
      isStockError: false,
      isColorError: false,
      isNotFound: false,
    };
  }

  return {
    message: normalized.message.trim().length > 0 ? normalized.message : t('cart.updateError'),
    isStockError: false,
    isColorError: false,
    isNotFound: false,
  };
}
