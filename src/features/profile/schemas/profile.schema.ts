import type { TFunction } from 'i18next';
import { z } from 'zod';

import { PROFILE_LIMITS, PROFILE_PHONE_REGEX } from '../constants';

export const editProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'profile.validation.nameRequired')
    .min(PROFILE_LIMITS.NAME_MIN, 'profile.validation.nameMin')
    .max(PROFILE_LIMITS.NAME_MAX, 'profile.validation.nameMax'),
  phone: z
    .string()
    .trim()
    .min(1, 'profile.validation.phoneRequired')
    .regex(PROFILE_PHONE_REGEX, 'profile.validation.phoneInvalid'),
});

export type EditProfileFormValues = z.infer<typeof editProfileSchema>;

export const changePasswordSchema = z
  .object({
    password: z
      .string()
      .min(1, 'profile.validation.currentPasswordRequired')
      .min(PROFILE_LIMITS.PASSWORD_MIN, 'profile.validation.passwordMin')
      .max(PROFILE_LIMITS.PASSWORD_MAX, 'profile.validation.passwordMax'),
    newPassword: z
      .string()
      .min(1, 'profile.validation.newPasswordRequired')
      .min(PROFILE_LIMITS.PASSWORD_MIN, 'profile.validation.passwordMin')
      .max(PROFILE_LIMITS.PASSWORD_MAX, 'profile.validation.passwordMax'),
    confirmPassword: z.string().min(1, 'profile.validation.confirmPasswordRequired'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'profile.validation.passwordsMustMatch',
    path: ['confirmPassword'],
  })
  .refine((data) => data.newPassword !== data.password, {
    message: 'profile.validation.passwordsMustDiffer',
    path: ['newPassword'],
  });

export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;

export function translateProfileValidationMessage(
  message: string | undefined,
  t: TFunction,
): string | undefined {
  if (!message) {
    return undefined;
  }

  switch (message) {
    case 'profile.validation.nameRequired':
    case 'profile.validation.nameMin':
    case 'profile.validation.nameMax':
    case 'profile.validation.phoneRequired':
    case 'profile.validation.phoneInvalid':
    case 'profile.validation.currentPasswordRequired':
    case 'profile.validation.newPasswordRequired':
    case 'profile.validation.passwordMin':
    case 'profile.validation.passwordMax':
    case 'profile.validation.passwordsMustDiffer':
    case 'profile.validation.confirmPasswordRequired':
    case 'profile.validation.passwordsMustMatch':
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
