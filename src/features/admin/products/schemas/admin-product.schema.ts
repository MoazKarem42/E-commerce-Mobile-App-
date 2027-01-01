import { z } from 'zod';

import { ADMIN_PRODUCTS_DEFAULTS } from '../constants';

const NUMERIC_PATTERN = /^\d+(\.\d+)?$/;
const INTEGER_PATTERN = /^\d+$/;

export const adminProductFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'admin.validation.titleRequired')
      .min(ADMIN_PRODUCTS_DEFAULTS.TITLE_MIN_LENGTH, 'admin.validation.titleMin')
      .max(ADMIN_PRODUCTS_DEFAULTS.TITLE_MAX_LENGTH, 'admin.validation.titleMax'),
    description: z.string().optional(),
    price: z
      .string()
      .trim()
      .min(1, 'admin.validation.priceRequired')
      .refine((value) => {
        if (!NUMERIC_PATTERN.test(value)) {
          return false;
        }
        const parsed = Number(value);
        return Number.isFinite(parsed) && parsed >= ADMIN_PRODUCTS_DEFAULTS.MIN_PRICE;
      }, 'admin.validation.priceMin'),
    priceAfterDiscount: z
      .string()
      .trim()
      .optional()
      .refine((value) => {
        if (!value) {
          return true;
        }
        if (!NUMERIC_PATTERN.test(value)) {
          return false;
        }
        const parsed = Number(value);
        return Number.isFinite(parsed) && parsed >= ADMIN_PRODUCTS_DEFAULTS.MIN_PRICE;
      }, 'admin.validation.discountMin'),
    quantity: z
      .string()
      .trim()
      .min(1, 'admin.validation.quantityRequired')
      .refine((value) => {
        if (!INTEGER_PATTERN.test(value)) {
          return false;
        }
        const parsed = Number(value);
        return Number.isSafeInteger(parsed) && parsed >= ADMIN_PRODUCTS_DEFAULTS.MIN_QUANTITY;
      }, 'admin.validation.quantityMin'),
    category: z.string().trim().min(1, 'admin.validation.categoryRequired'),
    subCategory: z.string().trim().min(1, 'admin.validation.subCategoryRequired'),
    brand: z.string().trim().min(1, 'admin.validation.brandRequired'),
    availableColors: z.array(z.string().trim().min(1)),
  })
  .superRefine((values, ctx) => {
    const discountRaw = values.priceAfterDiscount?.trim();
    if (!discountRaw) {
      return;
    }

    const price = Number(values.price);
    const discount = Number(discountRaw);
    if (
      Number.isFinite(price) &&
      Number.isFinite(discount) &&
      price >= ADMIN_PRODUCTS_DEFAULTS.MIN_PRICE &&
      discount >= price
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['priceAfterDiscount'],
        message: 'admin.validation.discountLessThanPrice',
      });
    }
  });

export type AdminProductFormValues = z.infer<typeof adminProductFormSchema>;
