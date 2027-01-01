import { z } from 'zod';

import { STORE_SETTINGS_EMAIL_REGEX } from '../constants';

export const adminStoreSettingsSchema = z.object({
  email: z.string().trim().regex(STORE_SETTINGS_EMAIL_REGEX, {
    message: 'admin.validation.settingsEmailInvalid',
  }),
  phone: z.string().trim().min(1, {
    message: 'admin.validation.settingsPhoneRequired',
  }),
  address: z.string().trim().min(1, {
    message: 'admin.validation.settingsAddressRequired',
  }),
  storeDays: z.string().trim().min(1, {
    message: 'admin.validation.settingsStoreDaysRequired',
  }),
  workingHours: z.string().trim().min(1, {
    message: 'admin.validation.settingsWorkingHoursRequired',
  }),
});

export type AdminStoreSettingsFormValues = z.infer<typeof adminStoreSettingsSchema>;
