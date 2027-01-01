import {
  type InfiniteData,
  keepPreviousData,
  useInfiniteQuery,
  type UseInfiniteQueryResult,
  useQuery,
  type UseQueryResult,
} from '@tanstack/react-query';

import { DEFAULT_PAGE_LIMIT, DEFAULT_PAGE_NUMBER } from '@/constants/pagination';
import { productsService, type ProductListItemDto } from '@/features/products';
import { getNextPageParamFromMeta } from '@/services/query/pagination';
import { queryKeys } from '@/services/query/query-keys';
import type { PaginatedResponse } from '@/types/common';

import { ADMIN_REVIEWS_PAGINATION, ADMIN_REVIEWS_QUERY_TIMINGS } from '../constants';
import { adminReviewsService } from '../services';
import type { AdminReviewsListParams, ReviewDto } from '../types';

export type AdminInfiniteReviewsParams = Omit<AdminReviewsListParams, 'page'>;

function normalizeParams(params?: AdminInfiniteReviewsParams): Record<string, unknown> {
  const product = params?.product?.trim();
  return {
    limit: params?.limit ?? DEFAULT_PAGE_LIMIT,
    ...(product ? { product } : {}),
  };
}

export function getAdminInfiniteReviewsQueryKey(params?: AdminInfiniteReviewsParams) {
  return queryKeys.reviews.adminInfinite(normalizeParams(params));
}

export function useAdminInfiniteReviewsQuery(
  params?: AdminInfiniteReviewsParams,
): UseInfiniteQueryResult<InfiniteData<PaginatedResponse<ReviewDto>, number>> {
  const limit = params?.limit ?? DEFAULT_PAGE_LIMIT;
  const product = params?.product?.trim() || undefined;
  const normalized = normalizeParams({ limit, product });

  return useInfiniteQuery<
    PaginatedResponse<ReviewDto>,
    Error,
    InfiniteData<PaginatedResponse<ReviewDto>, number>,
    ReturnType<typeof queryKeys.reviews.adminInfinite>,
    number
  >({
    queryKey: queryKeys.reviews.adminInfinite(normalized),
    initialPageParam: DEFAULT_PAGE_NUMBER,
    queryFn: ({ pageParam }) =>
      adminReviewsService.list({
        page: pageParam,
        limit,
        product,
      }),
    getNextPageParam: getNextPageParamFromMeta,
    placeholderData: keepPreviousData,
    staleTime: ADMIN_REVIEWS_QUERY_TIMINGS.STALE_TIME_MS,
    gcTime: ADMIN_REVIEWS_QUERY_TIMINGS.GC_TIME_MS,
  });
}

export function useAdminReviewDetailQuery(reviewId: string | undefined): UseQueryResult<ReviewDto> {
  const trimmedId = reviewId?.trim() ?? '';

  return useQuery<ReviewDto>({
    queryKey: queryKeys.reviews.detail(trimmedId),
    queryFn: () => adminReviewsService.getById(trimmedId),
    enabled: trimmedId.length > 0,
    staleTime: ADMIN_REVIEWS_QUERY_TIMINGS.STALE_TIME_MS,
    gcTime: ADMIN_REVIEWS_QUERY_TIMINGS.GC_TIME_MS,
  });
}

export function useAdminReviewsProductLookupQuery(): UseQueryResult<
  PaginatedResponse<ProductListItemDto>
> {
  const limit = ADMIN_REVIEWS_PAGINATION.LOOKUP_LIMIT;

  return useQuery<PaginatedResponse<ProductListItemDto>>({
    queryKey: queryKeys.products.list({ lookup: 'admin-reviews', limit }),
    queryFn: () => productsService.getProducts({ page: DEFAULT_PAGE_NUMBER, limit }),
    staleTime: ADMIN_REVIEWS_QUERY_TIMINGS.LOOKUP_STALE_TIME_MS,
    gcTime: ADMIN_REVIEWS_QUERY_TIMINGS.GC_TIME_MS,
  });
}
