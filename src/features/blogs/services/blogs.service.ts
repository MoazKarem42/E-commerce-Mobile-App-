import { axiosInstance } from '@/api';
import { buildPaginationParams, toPaginatedResponse } from '@/services/query/pagination';
import type { ApiPaginatedResponse, ApiSuccessResponse } from '@/types/api';
import type { PaginatedResponse } from '@/types/common';

import { BLOGS_ENDPOINTS } from '../constants';
import type { BlogDto, BlogsListParams } from '../types';

export function normalizeBlogsListParams(params?: BlogsListParams): BlogsListParams {
  const { page, limit } = buildPaginationParams(params);
  const normalized: BlogsListParams = { page, limit };

  const trimmedSearch = params?.search?.trim();
  if (trimmedSearch) {
    normalized.search = trimmedSearch;
  }

  const trimmedCategory = params?.category?.trim();
  if (trimmedCategory) {
    normalized.category = trimmedCategory;
  }

  return normalized;
}

export const blogsService = {
  async getBlogs(params?: BlogsListParams): Promise<PaginatedResponse<BlogDto>> {
    const response = await axiosInstance.get<ApiPaginatedResponse<BlogDto>>(BLOGS_ENDPOINTS.LIST, {
      params: normalizeBlogsListParams(params),
    });
    return toPaginatedResponse(response.data);
  },

  async getBlogByIdOrSlug(idOrSlug: string): Promise<BlogDto> {
    const response = await axiosInstance.get<ApiSuccessResponse<BlogDto>>(
      BLOGS_ENDPOINTS.DETAIL(idOrSlug.trim()),
    );
    return response.data.data;
  },
};
