import type { TFunction } from 'i18next';
import { z } from 'zod';

import { ADDRESS_LIMITS, EGYPTIAN_PHONE_REGEX, POSTAL_CODE_REGEX } from '../constants';

export const addressSchema = z.object({
  alias: z
    .string()
    .trim()
    .min(1, 'addresses.validation.aliasRequired')
    .min(ADDRESS_LIMITS.ALIAS_MIN, 'addresses.validation.aliasMin'),
  details: z.string().trim().min(1, 'addresses.validation.detailsRequired'),
  phone: z
    .string()
    .trim()
    .min(1, 'addresses.validation.phoneRequired')
    .regex(EGYPTIAN_PHONE_REGEX, 'addresses.validation.phoneInvalid'),
  city: z.string().trim().min(1, 'addresses.validation.cityRequired'),
  postalCode: z
    .string()
    .trim()
    .min(1, 'addresses.validation.postalCodeRequired')
    .min(ADDRESS_LIMITS.POSTAL_CODE_MIN, 'addresses.validation.postalCodeInvalid')
    .max(ADDRESS_LIMITS.POSTAL_CODE_MAX, 'addresses.validation.postalCodeInvalid')
    .regex(POSTAL_CODE_REGEX, 'addresses.validation.postalCodeInvalid'),
});

export type AddressFormValues = z.infer<typeof addressSchema>;

export function translateAddressValidationMessage(
  message: string | undefined,
  t: TFunction,
): string | undefined {
  if (!message) {
    return undefined;
  }

  switch (message) {
    case 'addresses.validation.aliasRequired':
    case 'addresses.validation.aliasMin':
    case 'addresses.validation.detailsRequired':
    case 'addresses.validation.phoneRequired':
    case 'addresses.validation.phoneInvalid':
    case 'addresses.validation.cityRequired':
    case 'addresses.validation.postalCodeRequired':
    case 'addresses.validation.postalCodeInvalid':
    case 'addresses.form.notFound':
    case 'errors.network':
    case 'errors.timeout':
    case 'errors.unauthorized':
    case 'errors.accountDeactivated':
    case 'errors.forbidden':
    case 'errors.notFound':
    case 'errors.conflict':
    case 'errors.validation':
    case 'errors.rateLimited':
    case 'errors.server':
    case 'errors.unknown':
      return t(message);
    default:
      return message;
  }
}
