import { z } from 'zod';

/**
 * Baseline reusable validation schema for future authentication forms.
 * Extend or refine once the actual backend authentication contract is confirmed.
 */
export const loginFormSchema = z.object({
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export type LoginFormValues = z.infer<typeof loginFormSchema>;
