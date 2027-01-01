import { z } from 'zod';

import { ADMIN_BRAND_VALIDATION } from '../constants';

export const adminBrandSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { message: 'admin.validation.nameRequired' })
    .min(ADMIN_BRAND_VALIDATION.NAME_MIN_LENGTH, { message: 'admin.validation.nameMin' })
    .max(ADMIN_BRAND_VALIDATION.NAME_MAX_LENGTH, { message: 'admin.validation.nameMax' }),
});

export type AdminBrandFormValues = z.infer<typeof adminBrandSchema>;
