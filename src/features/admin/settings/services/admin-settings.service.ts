import { axiosInstance } from '@/api';
import type { ApiSuccessResponse } from '@/types/api';

import { ADMIN_SETTINGS_ENDPOINTS } from '../constants';
import type {
  ResetStoreSettingsResponse,
  ResetStoreSettingsResult,
  StoreSettingsDto,
  UpdateStoreSettingsInput,
} from '../types';

export const adminSettingsService = {
  async getStoreSettings(): Promise<StoreSettingsDto> {
    const response = await axiosInstance.get<ApiSuccessResponse<StoreSettingsDto>>(
      ADMIN_SETTINGS_ENDPOINTS.SETTINGS,
    );
    return response.data.data;
  },

  async updateStoreSettings(input: UpdateStoreSettingsInput): Promise<StoreSettingsDto> {
    const body: UpdateStoreSettingsInput = {};

    if (input.email !== undefined) {
      body.email = input.email.trim();
    }
    if (input.phone !== undefined) {
      body.phone = input.phone.trim();
    }
    if (input.address !== undefined) {
      body.address = input.address.trim();
    }
    if (input.storeDays !== undefined) {
      body.storeDays = input.storeDays.trim();
    }
    if (input.workingHours !== undefined) {
      body.workingHours = input.workingHours.trim();
    }

    const response = await axiosInstance.patch<ApiSuccessResponse<StoreSettingsDto>>(
      ADMIN_SETTINGS_ENDPOINTS.SETTINGS,
      body,
    );
    return response.data.data;
  },

  async resetStoreSettings(): Promise<ResetStoreSettingsResult> {
    const response = await axiosInstance.delete<
      ApiSuccessResponse<ResetStoreSettingsResponse | StoreSettingsDto>
    >(ADMIN_SETTINGS_ENDPOINTS.SETTINGS);
    const payload = response.data.data;

    if ('data' in payload && payload.data) {
      return {
        message: payload.message ?? response.data.message ?? '',
        settings: payload.data,
      };
    }

    return {
      message: response.data.message ?? '',
      settings: payload as StoreSettingsDto,
    };
  },
};
