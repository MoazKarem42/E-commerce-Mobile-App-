import { z } from 'zod';

import { ADMIN_CATEGORIES_LIMITS } from '../constants';

const nameSchema = z
  .string()
  .trim()
  .min(1, 'admin.validation.nameRequired')
  .min(ADMIN_CATEGORIES_LIMITS.NAME_MIN, 'admin.validation.nameMin')
  .max(ADMIN_CATEGORIES_LIMITS.NAME_MAX, 'admin.validation.nameMax');

export const adminCategorySchema = z.object({
  name: nameSchema,
});

export const adminSubCategorySchema = z.object({
  name: nameSchema,
  category: z.string().trim().min(1, 'admin.validation.categoryRequired'),
});

// Unified shape for the shared editor hook while keeping both exported schemas intact.
export const adminCategoryEditorSchema = adminCategorySchema.extend({
  category: z.string().trim(),
});

export type AdminCategoryFormValues = z.infer<typeof adminCategorySchema>;
export type AdminSubCategoryFormValues = z.infer<typeof adminSubCategorySchema>;
export type AdminCategoryEditorValues = z.infer<typeof adminCategoryEditorSchema>;
