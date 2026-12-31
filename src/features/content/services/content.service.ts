import { axiosInstance } from '@/api';
import type { ApiSuccessResponse } from '@/types/api';

import { CONTENT_ENDPOINTS } from '../constants';
import type {
  AboutSectionDto,
  ContactMessageDto,
  ContactRequestDto,
  ContactSubmitResult,
  FaqDto,
  StoreSettingsDto,
} from '../types';

export const contentService = {
  async getAboutSections(): Promise<AboutSectionDto[]> {
    const response = await axiosInstance.get<ApiSuccessResponse<AboutSectionDto[]>>(
      CONTENT_ENDPOINTS.ABOUT,
    );
    return response.data.data;
  },

  async getFaqs(): Promise<FaqDto[]> {
    const response = await axiosInstance.get<ApiSuccessResponse<FaqDto[]>>(CONTENT_ENDPOINTS.FAQS);
    return [...response.data.data].sort((a, b) => a.order - b.order);
  },

  async getStoreSettings(): Promise<StoreSettingsDto> {
    const response = await axiosInstance.get<ApiSuccessResponse<StoreSettingsDto>>(
      CONTENT_ENDPOINTS.SETTINGS,
    );
    return response.data.data;
  },

  async submitContactMessage(payload: ContactRequestDto): Promise<ContactSubmitResult> {
    const body: ContactRequestDto = {
      name: payload.name.trim(),
      email: payload.email.trim(),
      message: payload.message.trim(),
    };

    const trimmedPhone = payload.phone?.trim();
    if (trimmedPhone) {
      body.phone = trimmedPhone;
    }

    const trimmedSubject = payload.subject?.trim();
    if (trimmedSubject) {
      body.subject = trimmedSubject;
    }

    const response = await axiosInstance.post<ApiSuccessResponse<ContactMessageDto>>(
      CONTENT_ENDPOINTS.CONTACT,
      body,
    );

    return {
      message: response.data.message ?? '',
      data: response.data.data,
    };
  },
};
