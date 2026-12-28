import { z } from 'zod';

import { AUTH_LIMITS, EMAIL_REGEX } from '../constants';

export const loginFormSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'auth.validation.emailRequired')
    .regex(EMAIL_REGEX, 'auth.validation.emailInvalid'),
  password: z
    .string()
    .min(1, 'auth.validation.passwordRequired')
    .min(AUTH_LIMITS.PASSWORD_MIN, 'auth.validation.passwordMin')
    .max(AUTH_LIMITS.PASSWORD_MAX, 'auth.validation.passwordMax'),
});

export type LoginFormValues = z.infer<typeof loginFormSchema>;
