import { z } from 'zod';

import { ADMIN_BLOG_VALIDATION } from '../constants';

export const adminBlogSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, { message: 'admin.validation.blogTitleRequired' })
    .min(ADMIN_BLOG_VALIDATION.TITLE_MIN_LENGTH, { message: 'admin.validation.blogTitleMin' })
    .max(ADMIN_BLOG_VALIDATION.TITLE_MAX_LENGTH, { message: 'admin.validation.blogTitleMax' }),
  category: z
    .string()
    .trim()
    .refine(
      (value) => value.length === 0 || value.length >= ADMIN_BLOG_VALIDATION.CATEGORY_MIN_LENGTH,
      { message: 'admin.validation.blogCategoryMin' },
    )
    .refine((value) => value.length <= ADMIN_BLOG_VALIDATION.CATEGORY_MAX_LENGTH, {
      message: 'admin.validation.blogCategoryMax',
    }),
  description: z
    .string()
    .trim()
    .min(1, { message: 'admin.validation.blogDescriptionRequired' })
    .min(ADMIN_BLOG_VALIDATION.DESCRIPTION_MIN_LENGTH, {
      message: 'admin.validation.blogDescriptionMin',
    }),
});

export type AdminBlogFormValues = z.infer<typeof adminBlogSchema>;
