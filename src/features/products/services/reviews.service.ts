import { axiosInstance } from '@/api';
import { toPaginatedResponse } from '@/services/query/pagination';
import type { ApiPaginatedResponse } from '@/types/api';
import type { PaginatedResponse } from '@/types/common';

import { PRODUCTS_ENDPOINTS } from '../constants';
import type { ProductReviewsParams, ReviewDto } from '../types';

export const reviewsService = {
  async getProductReviews(
    productId: string,
    params?: ProductReviewsParams,
  ): Promise<PaginatedResponse<ReviewDto>> {
    const response = await axiosInstance.get<ApiPaginatedResponse<ReviewDto>>(
      PRODUCTS_ENDPOINTS.REVIEWS,
      {
        params: {
          product: productId,
          ...(params?.page !== undefined ? { page: params.page } : {}),
          ...(params?.limit !== undefined ? { limit: params.limit } : {}),
        },
      },
    );
    return toPaginatedResponse(response.data);
  },
};
