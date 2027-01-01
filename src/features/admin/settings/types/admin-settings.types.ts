import type { StoreSettingsDto } from '@/features/content/types';

export type { StoreSettingsDto };

export interface StoreSettingsFields {
  email: string;
  phone: string;
  address: string;
  storeDays: string;
  workingHours: string;
}

export type UpdateStoreSettingsInput = Partial<StoreSettingsFields>;

export interface ResetStoreSettingsResponse {
  message: string;
  data: StoreSettingsDto;
}

export interface ResetStoreSettingsResult {
  message: string;
  settings: StoreSettingsDto;
}
