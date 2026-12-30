import { axiosInstance } from '@/api';
import { toPaginatedResponse } from '@/services/query/pagination';
import type { ApiMessageData, ApiPaginatedResponse, ApiSuccessResponse } from '@/types/api';
import type { PaginatedResponse } from '@/types/common';

import { REVIEWS_ENDPOINTS } from '../constants';
import type {
  CreateReviewPayload,
  ProductReviewsParams,
  ReviewDto,
  UpdateReviewPayload,
} from '../types';

export const reviewsService = {
  async getProductReviews(
    productId: string,
    params?: ProductReviewsParams,
  ): Promise<PaginatedResponse<ReviewDto>> {
    const response = await axiosInstance.get<ApiPaginatedResponse<ReviewDto>>(
      REVIEWS_ENDPOINTS.REVIEWS,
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

  async createReview(payload: CreateReviewPayload): Promise<ReviewDto> {
    const response = await axiosInstance.post<ApiSuccessResponse<ReviewDto>>(
      REVIEWS_ENDPOINTS.REVIEWS,
      {
        review: payload.review.trim(),
        rating: payload.rating,
        product: payload.product,
      },
    );
    return response.data.data;
  },

  async updateReview(reviewId: string, payload: UpdateReviewPayload): Promise<ReviewDto> {
    const body: UpdateReviewPayload = {};
    if (payload.review !== undefined) {
      body.review = payload.review.trim();
    }
    if (payload.rating !== undefined) {
      body.rating = payload.rating;
    }

    const response = await axiosInstance.patch<ApiSuccessResponse<ReviewDto>>(
      REVIEWS_ENDPOINTS.REVIEW_BY_ID(reviewId),
      body,
    );
    return response.data.data;
  },

  async deleteReview(reviewId: string): Promise<ApiMessageData> {
    const response = await axiosInstance.delete<ApiSuccessResponse<ApiMessageData>>(
      REVIEWS_ENDPOINTS.REVIEW_BY_ID(reviewId),
    );
    return response.data.data;
  },
};
