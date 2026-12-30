import { z } from 'zod';

export const couponCodeSchema = z.object({
  code: z.string().trim().min(1, 'coupons.codeRequired'),
});

export type CouponCodeFormValues = z.infer<typeof couponCodeSchema>;
