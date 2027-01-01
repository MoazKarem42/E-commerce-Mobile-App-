import { z } from 'zod';

import { ADMIN_COUPON_VALIDATION, isCalendarDateInFuture, isValidCalendarDate } from '../constants';

export function createAdminCouponSchema(originalExpireDate?: string | null) {
  return z
    .object({
      name: z
        .string()
        .trim()
        .min(1, { message: 'admin.validation.couponCodeRequired' })
        .min(ADMIN_COUPON_VALIDATION.CODE_MIN_LENGTH, {
          message: 'admin.validation.couponCodeMin',
        })
        .max(ADMIN_COUPON_VALIDATION.CODE_MAX_LENGTH, {
          message: 'admin.validation.couponCodeMax',
        }),
      discount: z
        .string()
        .trim()
        .min(1, { message: 'admin.validation.couponDiscountRequired' })
        .refine(
          (value) => {
            const parsed = Number(value);
            return (
              Number.isFinite(parsed) &&
              parsed >= ADMIN_COUPON_VALIDATION.DISCOUNT_MIN &&
              parsed <= ADMIN_COUPON_VALIDATION.DISCOUNT_MAX
            );
          },
          { message: 'admin.validation.couponDiscountRange' },
        ),
      expire: z
        .string()
        .trim()
        .min(1, { message: 'admin.validation.couponExpireRequired' })
        .refine((value) => isValidCalendarDate(value), {
          message: 'admin.validation.couponExpireInvalid',
        }),
    })
    .superRefine((values, ctx) => {
      if (!isValidCalendarDate(values.expire)) {
        return;
      }

      const originalExpire = originalExpireDate ?? null;
      const isUnchangedOnEdit = originalExpire !== null && values.expire === originalExpire;

      if (!isUnchangedOnEdit && !isCalendarDateInFuture(values.expire)) {
        ctx.addIssue({
          code: 'custom',
          path: ['expire'],
          message: 'admin.validation.couponExpireFuture',
        });
      }
    });
}

export const adminCouponSchema = createAdminCouponSchema();

export type AdminCouponFormValues = z.infer<typeof adminCouponSchema>;
