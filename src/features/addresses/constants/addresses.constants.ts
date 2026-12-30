import type { AddressDto } from '../types';

export const ADDRESSES_ENDPOINTS = {
  LIST: '/addresses',
  CREATE: '/addresses',
  UPDATE: (addressId: string) => `/addresses/${encodeURIComponent(addressId)}`,
  DELETE: (addressId: string) => `/addresses/${encodeURIComponent(addressId)}`,
} as const;

export const ADDRESS_LIMITS = {
  ALIAS_MIN: 2,
  POSTAL_CODE_MIN: 3,
  POSTAL_CODE_MAX: 10,
} as const;

export const ADDRESSES_STALE_TIME_MS = 5 * 60_000;

export const EGYPTIAN_PHONE_REGEX = /^01[0125][0-9]{8}$/;
export const POSTAL_CODE_REGEX = /^[A-Za-z0-9][A-Za-z0-9\s-]{1,8}[A-Za-z0-9]$/;

export function formatAddressLine(
  address: Pick<AddressDto, 'details' | 'city' | 'postalCode'>,
): string {
  return [address.details, address.city, address.postalCode]
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part))
    .join(', ');
}
