import { Platform } from 'react-native';

import { axiosInstance } from '@/api';
import type { AuthUser } from '@/features/auth';
import type { ApiMessageData, ApiSuccessResponse } from '@/types/api';

import { PROFILE_ENDPOINTS, PROFILE_UPLOAD_TIMEOUT_MS } from '../constants';
import type { ChangePasswordPayload, PickedAvatarAsset, UpdateProfilePayload } from '../types';

async function appendAvatarToFormData(
  formData: FormData,
  avatar: PickedAvatarAsset,
): Promise<void> {
  if (Platform.OS === 'web') {
    const response = await fetch(avatar.uri);
    const blob = await response.blob();
    formData.append('profileImg', blob, avatar.name);
    return;
  }

  formData.append('profileImg', {
    uri: avatar.uri,
    name: avatar.name,
    type: avatar.type,
  } as unknown as Blob);
}

export const profileService = {
  async updateProfile(payload: UpdateProfilePayload): Promise<AuthUser> {
    const name = payload.name.trim();
    const email = payload.email.trim().toLowerCase();
    const phone = payload.phone.trim();

    if (payload.avatar) {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('email', email);
      formData.append('phone', phone);
      await appendAvatarToFormData(formData, payload.avatar);

      const response = await axiosInstance.patch<ApiSuccessResponse<AuthUser>>(
        PROFILE_ENDPOINTS.UPDATE_INFO,
        formData,
        { timeout: PROFILE_UPLOAD_TIMEOUT_MS },
      );
      return response.data.data;
    }

    const response = await axiosInstance.patch<ApiSuccessResponse<AuthUser>>(
      PROFILE_ENDPOINTS.UPDATE_INFO,
      { name, email, phone },
    );
    return response.data.data;
  },

  async changePassword(payload: ChangePasswordPayload): Promise<ApiMessageData> {
    const response = await axiosInstance.patch<ApiSuccessResponse<ApiMessageData>>(
      PROFILE_ENDPOINTS.CHANGE_PASSWORD,
      {
        password: payload.password,
        newPassword: payload.newPassword,
      },
    );
    return response.data.data;
  },

  async deactivateAccount(): Promise<ApiMessageData> {
    const response = await axiosInstance.delete<ApiSuccessResponse<ApiMessageData>>(
      PROFILE_ENDPOINTS.DELETE_ACCOUNT,
    );
    return response.data.data;
  },
};
