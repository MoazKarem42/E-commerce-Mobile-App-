import { axiosInstance } from '@/api';
import { CONTENT_ENDPOINTS } from '@/features/content';
import { buildPaginationParams, toPaginatedResponse } from '@/services/query/pagination';
import type { ApiMessageData, ApiPaginatedResponse, ApiSuccessResponse } from '@/types/api';
import type { PaginatedResponse } from '@/types/common';

import type {
  AboutSectionDto,
  AdminAboutSectionInput,
  AdminContactMessageDto,
  AdminContactsListParams,
  AdminFaqInput,
  AdminUpdateContactPayload,
  FaqDto,
} from '../types';

export const adminContentService = {
  async listFaqs(): Promise<FaqDto[]> {
    const response = await axiosInstance.get<ApiSuccessResponse<FaqDto[]>>(CONTENT_ENDPOINTS.FAQS);
    return [...response.data.data].sort((a, b) => a.order - b.order);
  },

  async createFaq(payload: AdminFaqInput): Promise<FaqDto> {
    const body: AdminFaqInput = {
      question: payload.question.trim(),
      answer: payload.answer.trim(),
      order: payload.order ?? 0,
    };
    const response = await axiosInstance.post<ApiSuccessResponse<FaqDto>>(
      CONTENT_ENDPOINTS.FAQS,
      body,
    );
    return response.data.data;
  },

  async updateFaq(id: string, payload: Partial<AdminFaqInput>): Promise<FaqDto> {
    const body: Partial<AdminFaqInput> = {};
    if (payload.question !== undefined) {
      body.question = payload.question.trim();
    }
    if (payload.answer !== undefined) {
      body.answer = payload.answer.trim();
    }
    if (payload.order !== undefined) {
      body.order = payload.order;
    }
    const response = await axiosInstance.patch<ApiSuccessResponse<FaqDto>>(
      `${CONTENT_ENDPOINTS.FAQS}/${encodeURIComponent(id)}`,
      body,
    );
    return response.data.data;
  },

  async deleteFaq(id: string): Promise<void> {
    await axiosInstance.delete<ApiSuccessResponse<ApiMessageData>>(
      `${CONTENT_ENDPOINTS.FAQS}/${encodeURIComponent(id)}`,
    );
  },

  async listAboutSections(): Promise<AboutSectionDto[]> {
    const response = await axiosInstance.get<ApiSuccessResponse<AboutSectionDto[]>>(
      CONTENT_ENDPOINTS.ABOUT,
    );
    return response.data.data;
  },

  async createAboutSection(payload: AdminAboutSectionInput): Promise<AboutSectionDto> {
    const response = await axiosInstance.post<ApiSuccessResponse<AboutSectionDto>>(
      CONTENT_ENDPOINTS.ABOUT,
      {
        title: payload.title.trim(),
        description: payload.description.trim(),
      },
    );
    return response.data.data;
  },

  async updateAboutSection(
    id: string,
    payload: Partial<AdminAboutSectionInput>,
  ): Promise<AboutSectionDto> {
    const body: Partial<AdminAboutSectionInput> = {};
    if (payload.title !== undefined) {
      body.title = payload.title.trim();
    }
    if (payload.description !== undefined) {
      body.description = payload.description.trim();
    }
    const response = await axiosInstance.patch<ApiSuccessResponse<AboutSectionDto>>(
      `${CONTENT_ENDPOINTS.ABOUT}/${encodeURIComponent(id)}`,
      body,
    );
    return response.data.data;
  },

  async replaceAllAboutSections(sections: AdminAboutSectionInput[]): Promise<AboutSectionDto[]> {
    const body = sections.map((section) => ({
      title: section.title.trim(),
      description: section.description.trim(),
    }));
    const response = await axiosInstance.put<ApiSuccessResponse<AboutSectionDto[]>>(
      CONTENT_ENDPOINTS.ABOUT,
      body,
    );
    return response.data.data;
  },

  async deleteAboutSection(id: string): Promise<void> {
    await axiosInstance.delete<ApiSuccessResponse<ApiMessageData>>(
      `${CONTENT_ENDPOINTS.ABOUT}/${encodeURIComponent(id)}`,
    );
  },

  async listContacts(
    params?: AdminContactsListParams,
  ): Promise<PaginatedResponse<AdminContactMessageDto>> {
    const { page, limit } = buildPaginationParams(params);
    const search = params?.search?.trim();

    const response = await axiosInstance.get<ApiPaginatedResponse<AdminContactMessageDto>>(
      CONTENT_ENDPOINTS.CONTACT,
      {
        params: {
          page,
          limit,
          ...(search ? { search } : {}),
          ...(params?.status ? { status: params.status } : {}),
          ...(params?.isRead !== undefined ? { isRead: String(params.isRead) } : {}),
        },
      },
    );
    return toPaginatedResponse(response.data);
  },

  async getContactById(id: string): Promise<AdminContactMessageDto> {
    const response = await axiosInstance.get<ApiSuccessResponse<AdminContactMessageDto>>(
      `${CONTENT_ENDPOINTS.CONTACT}/${encodeURIComponent(id)}`,
    );
    return response.data.data;
  },

  async updateContact(
    id: string,
    payload: AdminUpdateContactPayload,
  ): Promise<AdminContactMessageDto> {
    const body: AdminUpdateContactPayload = {};
    if (payload.status !== undefined) {
      body.status = payload.status;
    }
    if (payload.isRead !== undefined) {
      body.isRead = payload.isRead;
    }
    if (payload.reply !== undefined) {
      body.reply = payload.reply.trim();
    }
    const response = await axiosInstance.patch<ApiSuccessResponse<AdminContactMessageDto>>(
      `${CONTENT_ENDPOINTS.CONTACT}/${encodeURIComponent(id)}`,
      body,
    );
    return response.data.data;
  },

  async deleteContact(id: string): Promise<void> {
    await axiosInstance.delete<ApiSuccessResponse<ApiMessageData>>(
      `${CONTENT_ENDPOINTS.CONTACT}/${encodeURIComponent(id)}`,
    );
  },
};
