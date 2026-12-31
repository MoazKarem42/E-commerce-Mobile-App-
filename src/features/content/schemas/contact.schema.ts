import type { TFunction } from 'i18next';
import { z } from 'zod';

import { CONTACT_LIMITS, CONTENT_EMAIL_REGEX } from '../constants';

export const contactFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'content.contact.validation.nameRequired')
    .min(CONTACT_LIMITS.NAME_MIN, 'content.contact.validation.nameMin')
    .max(CONTACT_LIMITS.NAME_MAX, 'content.contact.validation.nameMax'),
  email: z
    .string()
    .trim()
    .min(1, 'content.contact.validation.emailRequired')
    .regex(CONTENT_EMAIL_REGEX, 'content.contact.validation.emailInvalid'),
  phone: z.string().trim(),
  subject: z
    .string()
    .trim()
    .max(CONTACT_LIMITS.SUBJECT_MAX, 'content.contact.validation.subjectMax'),
  message: z
    .string()
    .trim()
    .min(1, 'content.contact.validation.messageRequired')
    .min(CONTACT_LIMITS.MESSAGE_MIN, 'content.contact.validation.messageMin'),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;

export function translateContactValidationMessage(
  message: string | undefined,
  t: TFunction,
): string | undefined {
  if (!message) {
    return undefined;
  }

  switch (message) {
    case 'content.contact.validation.nameRequired':
    case 'content.contact.validation.nameMin':
    case 'content.contact.validation.nameMax':
    case 'content.contact.validation.emailRequired':
    case 'content.contact.validation.emailInvalid':
    case 'content.contact.validation.subjectMax':
    case 'content.contact.validation.messageRequired':
    case 'content.contact.validation.messageMin':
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
