import { z } from 'zod';

import { ADMIN_CONTENT_LIMITS } from '../constants';

const NON_NEGATIVE_INT_REGEX = /^\d+$/;

export const adminFaqSchema = z.object({
  question: z.string().trim().min(1, 'admin.validation.faqQuestionRequired'),
  answer: z.string().trim().min(1, 'admin.validation.faqAnswerRequired'),
  order: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || (NON_NEGATIVE_INT_REGEX.test(value) && Number(value) >= 0),
      'admin.validation.faqOrderInvalid',
    ),
});

export type AdminFaqFormValues = z.infer<typeof adminFaqSchema>;

export const adminAboutSectionSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'admin.validation.aboutTitleRequired')
    .min(ADMIN_CONTENT_LIMITS.ABOUT_TITLE_MIN, 'admin.validation.aboutTitleMin')
    .max(ADMIN_CONTENT_LIMITS.ABOUT_TITLE_MAX, 'admin.validation.aboutTitleMax'),
  description: z
    .string()
    .trim()
    .min(1, 'admin.validation.aboutDescriptionRequired')
    .min(ADMIN_CONTENT_LIMITS.ABOUT_DESCRIPTION_MIN, 'admin.validation.aboutDescriptionMin'),
});

export type AdminAboutSectionFormValues = z.infer<typeof adminAboutSectionSchema>;
