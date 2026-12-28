import { z } from 'zod';

import { AUTH_LIMITS } from '../constants';

export const resetPasswordFormSchema = z
  .object({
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

export type ResetPasswordFormValues = z.infer<typeof resetPasswordFormSchema>;
