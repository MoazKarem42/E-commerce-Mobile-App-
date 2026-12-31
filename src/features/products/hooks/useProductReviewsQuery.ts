import { useQuery } from '@tanstack/react-query';

import { reviewsService } from '@/features/reviews/services';
import type { ProductReviewsParams, ReviewDto } from '@/features/reviews/types';
import { queryKeys } from '@/services/query/query-keys';
import type { PaginatedResponse } from '@/types/common';

import { PRODUCTS_DEFAULTS } from '../constants';

export function useProductReviewsQuery(
  productId: string | undefined,
  params?: ProductReviewsParams,
) {
  const trimmedId = productId?.trim();
  const normalizedParams: ProductReviewsParams = {
    page: params?.page ?? 1,
    limit: params?.limit ?? PRODUCTS_DEFAULTS.REVIEWS_PREVIEW_LIMIT,
  };

  return useQuery<PaginatedResponse<ReviewDto>>({
    queryKey: queryKeys.reviews.listByProduct(
      trimmedId ?? '',
      normalizedParams as Record<string, unknown>,
    ),
    queryFn: () => reviewsService.getProductReviews(trimmedId ?? '', normalizedParams),
    enabled: Boolean(trimmedId),
    staleTime: PRODUCTS_DEFAULTS.STALE_TIME_REVIEWS_MS,
    gcTime: PRODUCTS_DEFAULTS.GC_TIME_MS,
  });
}
