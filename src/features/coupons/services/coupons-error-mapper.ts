import type { TFunction } from 'i18next';

import { normalizeApiError } from '@/api';

import type { MappedCouponError } from '../types';

export function mapCouponError(error: unknown, t: TFunction): MappedCouponError {
  const normalized = normalizeApiError(error);
  const msg = normalized.message.toLowerCase();

  if (msg.includes('expired')) {
    return { code: 'EXPIRED', message: t('coupons.expiredCoupon') };
  }
  if (msg.includes('invalid coupon')) {
    return { code: 'INVALID', message: t('coupons.invalidCode') };
  }
  if (msg.includes('cart is empty') || msg.includes('cart not found')) {
    return { code: 'CART_EMPTY', message: t('coupons.cartEmptyForCoupon') };
  }
  if (msg.includes('no coupon applied')) {
    return { code: 'NO_COUPON', message: t('coupons.noCouponApplied') };
  }

  switch (normalized.code) {
    case 'NETWORK_ERROR':
      return { code: 'UNKNOWN', message: t('errors.network') };
    case 'TIMEOUT_ERROR':
      return { code: 'UNKNOWN', message: t('errors.timeout') };
    case 'UNAUTHORIZED':
      return { code: 'UNKNOWN', message: t('errors.unauthorized') };
    case 'FORBIDDEN':
      return { code: 'UNKNOWN', message: t('errors.forbidden') };
    case 'RATE_LIMITED':
      return { code: 'UNKNOWN', message: t('errors.rateLimited') };
    case 'SERVER_ERROR':
      return { code: 'UNKNOWN', message: t('errors.server') };
    default:
      return { code: 'UNKNOWN', message: normalized.message || t('coupons.applyError') };
  }
}
