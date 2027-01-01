import { z } from 'zod';

import { ADMIN_CUSTOMER_VALIDATION } from '../constants';

export const adminCustomerProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { message: 'admin.validation.customerNameRequired' })
    .min(ADMIN_CUSTOMER_VALIDATION.NAME_MIN_LENGTH, { message: 'admin.validation.customerNameMin' })
    .max(ADMIN_CUSTOMER_VALIDATION.NAME_MAX_LENGTH, {
      message: 'admin.validation.customerNameMax',
    }),
  email: z.string().trim().regex(ADMIN_CUSTOMER_VALIDATION.EMAIL_REGEX, {
    message: 'admin.validation.customerEmailInvalid',
  }),
  phone: z
    .string()
    .trim()
    .refine((value) => value.length === 0 || ADMIN_CUSTOMER_VALIDATION.PHONE_REGEX.test(value), {
      message: 'admin.validation.customerPhoneInvalid',
    }),
});

export type AdminCustomerProfileFormValues = z.infer<typeof adminCustomerProfileSchema>;
