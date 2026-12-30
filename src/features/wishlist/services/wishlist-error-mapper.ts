import type { TFunction } from 'i18next';

import { normalizeApiError } from '@/api';
import { HTTP_STATUS } from '@/constants/api';

import type { MappedWishlistError } from '../types';

const ALREADY_IN_WISHLIST_PATTERN = /already in your wishlist/i;
const NOT_FOUND_IN_WISHLIST_PATTERN = /not found in your wishlist/i;

export function isAlreadyInWishlistError(error: unknown): boolean {
  const normalized = normalizeApiError(error);
  return (
    normalized.statusCode === HTTP_STATUS.CONFLICT ||
    normalized.code === 'CONFLICT' ||
    ALREADY_IN_WISHLIST_PATTERN.test(normalized.message)
  );
}

export function isNotFoundInWishlistError(error: unknown): boolean {
  const normalized = normalizeApiError(error);
  return (
    normalized.statusCode === HTTP_STATUS.NOT_FOUND ||
    normalized.code === 'NOT_FOUND' ||
    NOT_FOUND_IN_WISHLIST_PATTERN.test(normalized.message)
  );
}

export function mapWishlistError(error: unknown, t: TFunction): MappedWishlistError {
  const normalized = normalizeApiError(error);

  if (
    normalized.statusCode === HTTP_STATUS.CONFLICT ||
    ALREADY_IN_WISHLIST_PATTERN.test(normalized.message)
  ) {
    return {
      message: t('wishlist.alreadyInWishlist'),
      isAlreadyInWishlist: true,
      isNotFound: false,
    };
  }

  if (
    normalized.statusCode === HTTP_STATUS.NOT_FOUND ||
    NOT_FOUND_IN_WISHLIST_PATTERN.test(normalized.message)
  ) {
    return {
      message: normalized.message.trim() || t('wishlist.toggleError'),
      isAlreadyInWishlist: false,
      isNotFound: true,
    };
  }

  return {
    message: normalized.message.trim() || t('wishlist.toggleError'),
    isAlreadyInWishlist: false,
    isNotFound: false,
  };
}
