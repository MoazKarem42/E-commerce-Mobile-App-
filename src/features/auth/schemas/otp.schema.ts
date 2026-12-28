import { z } from 'zod';

import { AUTH_LIMITS, OTP_REGEX } from '../constants';

export const otpFormSchema = z.object({
  otp: z
    .string()
    .trim()
    .min(1, 'auth.validation.otpRequired')
    .regex(/^\d+$/, 'auth.validation.otpNumeric')
    .length(AUTH_LIMITS.OTP_LENGTH, 'auth.validation.otpLength')
    .regex(OTP_REGEX, 'auth.validation.otpNumeric'),
});

export type OtpFormValues = z.infer<typeof otpFormSchema>;
