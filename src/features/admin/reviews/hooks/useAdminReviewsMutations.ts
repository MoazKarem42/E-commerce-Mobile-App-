import { useMutation, type UseMutationResult, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/services/query/query-keys';

import { adminReviewsService } from '../services';
import type { DeleteAdminReviewVariables } from '../types';

export function useDeleteAdminReviewMutation(): UseMutationResult<
  void,
  unknown,
  DeleteAdminReviewVariables
> {
  const queryClient = useQueryClient();

  return useMutation<void, unknown, DeleteAdminReviewVariables>({
    mutationFn: ({ reviewId }) => adminReviewsService.remove(reviewId),
    onSuccess: async (_data, variables) => {
      queryClient.removeQueries({ queryKey: queryKeys.reviews.detail(variables.reviewId) });
      const productId = variables.productId?.trim();
      const invalidations = [
        queryClient.invalidateQueries({ queryKey: queryKeys.reviews.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.products.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.counts() }),
      ];
      if (productId) {
        invalidations.push(
          queryClient.invalidateQueries({ queryKey: queryKeys.products.detail(productId) }),
        );
      }
      await Promise.all(invalidations);
    },
  });
}
