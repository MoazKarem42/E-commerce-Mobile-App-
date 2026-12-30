import { z } from 'zod';

export const checkoutSubmissionSchema = z.object({
  addressId: z.string().trim().min(1),
  paymentMethod: z.enum(['cash', 'card']),
});

export type CheckoutSubmissionValues = z.infer<typeof checkoutSubmissionSchema>;
