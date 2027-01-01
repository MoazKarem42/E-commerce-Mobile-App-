import { axiosInstance } from '@/api';
import { ADMIN_UPLOAD_TIMEOUT_MS, appendImageToFormData } from '@/features/admin/shared';
import { buildPaginationParams, toPaginatedResponse } from '@/services/query/pagination';
import type { ApiPaginatedResponse, ApiSuccessResponse } from '@/types/api';
import type { PaginatedResponse } from '@/types/common';

import { ADMIN_BLOGS_ENDPOINTS } from '../constants';
import type {
  AdminBlogsListParams,
  BlogDto,
  CreateAdminBlogInput,
  UpdateAdminBlogInput,
} from '../types';

function buildQueryParams(params?: AdminBlogsListParams): Record<string, string | number> {
  const { page, limit } = buildPaginationParams(params);
  const query: Record<string, string | number> = { page, limit };

  const search = params?.search?.trim();
  if (search) {
    query.search = search;
  }

  const category = params?.category?.trim();
  if (category) {
    query.category = category;
  }

  return query;
}

export const adminBlogsService = {
  async list(params?: AdminBlogsListParams): Promise<PaginatedResponse<BlogDto>> {
    const response = await axiosInstance.get<ApiPaginatedResponse<BlogDto>>(
      ADMIN_BLOGS_ENDPOINTS.LIST,
      { params: buildQueryParams(params) },
    );
    return toPaginatedResponse(response.data);
  },

  async getById(id: string): Promise<BlogDto> {
    const response = await axiosInstance.get<ApiSuccessResponse<BlogDto>>(
      ADMIN_BLOGS_ENDPOINTS.BY_ID(id.trim()),
    );
    return response.data.data;
  },

  async create(input: CreateAdminBlogInput): Promise<BlogDto> {
    const formData = new FormData();
    formData.append('title', input.title.trim());
    formData.append('description', input.description.trim());

    const trimmedCategory = input.category?.trim();
    if (trimmedCategory) {
      formData.append('category', trimmedCategory);
    }

    if (input.image) {
      await appendImageToFormData(formData, 'image', input.image);
    }

    const response = await axiosInstance.post<ApiSuccessResponse<BlogDto>>(
      ADMIN_BLOGS_ENDPOINTS.LIST,
      formData,
      { timeout: ADMIN_UPLOAD_TIMEOUT_MS },
    );
    return response.data.data;
  },

  async update(id: string, input: UpdateAdminBlogInput): Promise<BlogDto> {
    const trimmedId = id.trim();
    const trimmedTitle = input.title?.trim();
    const trimmedDescription = input.description?.trim();
    const trimmedCategory = input.category?.trim();

    if (input.image) {
      const formData = new FormData();
      if (trimmedTitle !== undefined) {
        formData.append('title', trimmedTitle);
      }
      if (trimmedDescription !== undefined) {
        formData.append('description', trimmedDescription);
      }
      if (trimmedCategory) {
        formData.append('category', trimmedCategory);
      }
      await appendImageToFormData(formData, 'image', input.image);

      const response = await axiosInstance.patch<ApiSuccessResponse<BlogDto>>(
        ADMIN_BLOGS_ENDPOINTS.BY_ID(trimmedId),
        formData,
        { timeout: ADMIN_UPLOAD_TIMEOUT_MS },
      );
      return response.data.data;
    }

    const payload: Record<string, string> = {};
    if (trimmedTitle !== undefined) {
      payload.title = trimmedTitle;
    }
    if (trimmedDescription !== undefined) {
      payload.description = trimmedDescription;
    }
    if (trimmedCategory) {
      payload.category = trimmedCategory;
    }

    const response = await axiosInstance.patch<ApiSuccessResponse<BlogDto>>(
      ADMIN_BLOGS_ENDPOINTS.BY_ID(trimmedId),
      payload,
    );
    return response.data.data;
  },

  async remove(id: string): Promise<void> {
    await axiosInstance.delete(ADMIN_BLOGS_ENDPOINTS.BY_ID(id.trim()));
  },
};
