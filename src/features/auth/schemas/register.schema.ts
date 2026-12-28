import { z } from 'zod';

import { AUTH_LIMITS, EGYPTIAN_PHONE_REGEX, EMAIL_REGEX } from '../constants';

export const registerFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'auth.validation.nameRequired')
      .min(AUTH_LIMITS.NAME_MIN, 'auth.validation.nameMin')
      .max(AUTH_LIMITS.NAME_MAX, 'auth.validation.nameMax'),
    email: z
      .string()
      .trim()
      .min(1, 'auth.validation.emailRequired')
      .regex(EMAIL_REGEX, 'auth.validation.emailInvalid'),
    phone: z
      .string()
      .trim()
      .min(1, 'auth.validation.phoneRequired')
      .regex(EGYPTIAN_PHONE_REGEX, 'auth.validation.phoneInvalid'),
    password: z
      .string()
      .min(1, 'auth.validation.passwordRequired')
      .min(AUTH_LIMITS.PASSWORD_MIN, 'auth.validation.passwordMin')
      .max(AUTH_LIMITS.PASSWORD_MAX, 'auth.validation.passwordMax'),
    confirmPassword: z.string().min(1, 'auth.validation.confirmPasswordRequired'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'auth.validation.passwordsMismatch',
    path: ['confirmPassword'],
  });

export type RegisterFormValues = z.infer<typeof registerFormSchema>;
