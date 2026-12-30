import { type QueryClient, useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/services/query/query-keys';
import type { ApiMessageData } from '@/types/api';

import { reviewsService } from '../services';
import type { CreateReviewPayload, ReviewDto, UpdateReviewPayload } from '../types';

export interface UpdateReviewVariables {
  reviewId: string;
  productId: string;
  payload: UpdateReviewPayload;
}

export interface DeleteReviewVariables {
  reviewId: string;
  productId: string;
}

function invalidateReviewCaches(queryClient: QueryClient, productId: string) {
  void queryClient.invalidateQueries({ queryKey: queryKeys.reviews.byProduct(productId) });
  void queryClient.invalidateQueries({ queryKey: queryKeys.products.detail(productId) });
  void queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
}

export function useCreateReviewMutation() {
  const queryClient = useQueryClient();

  return useMutation<ReviewDto, unknown, CreateReviewPayload>({
    mutationFn: (payload) => reviewsService.createReview(payload),
    onSuccess: (_data, variables) => {
      invalidateReviewCaches(queryClient, variables.product);
    },
  });
}

export function useUpdateReviewMutation() {
  const queryClient = useQueryClient();

  return useMutation<ReviewDto, unknown, UpdateReviewVariables>({
    mutationFn: ({ reviewId, payload }) => reviewsService.updateReview(reviewId, payload),
    onSuccess: (_data, variables) => {
      invalidateReviewCaches(queryClient, variables.productId);
    },
  });
}

export function useDeleteReviewMutation() {
  const queryClient = useQueryClient();

  return useMutation<ApiMessageData, unknown, DeleteReviewVariables>({
    mutationFn: ({ reviewId }) => reviewsService.deleteReview(reviewId),
    onSuccess: (_data, variables) => {
      invalidateReviewCaches(queryClient, variables.productId);
    },
  });
}
