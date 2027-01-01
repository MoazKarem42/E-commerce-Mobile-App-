import { useQuery } from '@tanstack/react-query';

import { DEFAULT_PAGE_LIMIT } from '@/constants/pagination';
import { queryKeys } from '@/services/query/query-keys';
import type { PaginatedResponse } from '@/types/common';

import { REVIEWS_LIMITS } from '../constants';
import { reviewsService } from '../services';
import type { ReviewDto } from '../types';

export function useLatestReviewsQuery(limit = DEFAULT_PAGE_LIMIT) {
  return useQuery<PaginatedResponse<ReviewDto>>({
    queryKey: queryKeys.reviews.latest(limit),
    queryFn: () => reviewsService.getLatestReviews({ page: 1, limit }),
    staleTime: REVIEWS_LIMITS.STALE_TIME_MS,
    gcTime: REVIEWS_LIMITS.GC_TIME_MS,
  });
}
