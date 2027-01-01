import { axiosInstance } from '@/api';
import { buildPaginationParams, toPaginatedResponse } from '@/services/query/pagination';
import type { ApiPaginatedResponse, ApiSuccessResponse } from '@/types/api';
import type { PaginatedResponse } from '@/types/common';

import { ADMIN_REVIEWS_ENDPOINTS } from '../constants';
import type { AdminReviewsListParams, ReviewDto } from '../types';

function buildQueryParams(params?: AdminReviewsListParams): Record<string, string | number> {
  const { page, limit } = buildPaginationParams(params);
  const query: Record<string, string | number> = { page, limit };
  const product = params?.product?.trim();
  if (product) {
    query.product = product;
  }
  return query;
}

export const adminReviewsService = {
  async list(params?: AdminReviewsListParams): Promise<PaginatedResponse<ReviewDto>> {
    const response = await axiosInstance.get<ApiPaginatedResponse<ReviewDto>>(
      ADMIN_REVIEWS_ENDPOINTS.LIST,
      { params: buildQueryParams(params) },
    );
    return toPaginatedResponse(response.data);
  },

  async getById(reviewId: string): Promise<ReviewDto> {
    const response = await axiosInstance.get<ApiSuccessResponse<ReviewDto>>(
      ADMIN_REVIEWS_ENDPOINTS.BY_ID(reviewId),
    );
    return response.data.data;
  },

  async remove(reviewId: string): Promise<void> {
    await axiosInstance.delete(ADMIN_REVIEWS_ENDPOINTS.BY_ID(reviewId));
  },
};
