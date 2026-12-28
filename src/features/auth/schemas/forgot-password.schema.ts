import { z } from 'zod';

import { EMAIL_REGEX } from '../constants';

export const forgotPasswordFormSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'auth.validation.emailRequired')
    .regex(EMAIL_REGEX, 'auth.validation.emailInvalid'),
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordFormSchema>;
