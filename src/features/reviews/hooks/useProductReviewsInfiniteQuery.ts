import { type InfiniteData, useInfiniteQuery } from '@tanstack/react-query';

import { getNextPageParamFromMeta } from '@/services/query/pagination';
import { queryKeys } from '@/services/query/query-keys';
import type { PaginatedResponse } from '@/types/common';

import { REVIEWS_LIMITS } from '../constants';
import { reviewsService } from '../services';
import type { ReviewDto } from '../types';

export function useProductReviewsInfiniteQuery(
  productId: string | undefined,
  limit = REVIEWS_LIMITS.PAGE_LIMIT,
) {
  const trimmedId = productId?.trim() ?? '';

  return useInfiniteQuery<
    PaginatedResponse<ReviewDto>,
    Error,
    InfiniteData<PaginatedResponse<ReviewDto>, number>,
    ReturnType<typeof queryKeys.reviews.infiniteByProduct>,
    number
  >({
    queryKey: queryKeys.reviews.infiniteByProduct(trimmedId, limit),
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      reviewsService.getProductReviews(trimmedId, {
        page: pageParam,
        limit,
      }),
    getNextPageParam: getNextPageParamFromMeta,
    enabled: trimmedId.length > 0,
    staleTime: REVIEWS_LIMITS.STALE_TIME_MS,
    gcTime: REVIEWS_LIMITS.GC_TIME_MS,
  });
}
