import { keepPreviousData, useQuery, type UseQueryResult } from '@tanstack/react-query';

import { DEFAULT_PAGE_LIMIT, DEFAULT_PAGE_NUMBER } from '@/constants/pagination';
import { productsService, type ProductListItemDto } from '@/features/products';
import { queryKeys } from '@/services/query/query-keys';
import type { PaginatedResponse } from '@/types/common';

import { ADMIN_REVIEWS_PAGINATION, ADMIN_REVIEWS_QUERY_TIMINGS } from '../constants';
import { adminReviewsService } from '../services';
import type { AdminReviewsListParams, ReviewDto } from '../types';

function normalizeParams(params?: AdminReviewsListParams): Record<string, unknown> {
  const product = params?.product?.trim();
  return {
    page: params?.page ?? DEFAULT_PAGE_NUMBER,
    limit: params?.limit ?? DEFAULT_PAGE_LIMIT,
    ...(product ? { product } : {}),
  };
}

export function getAdminReviewsListQueryKey(params?: AdminReviewsListParams) {
  return queryKeys.reviews.adminList(normalizeParams(params));
}

export function useAdminReviewsListQuery(
  params?: AdminReviewsListParams,
): UseQueryResult<PaginatedResponse<ReviewDto>, Error> {
  const page = params?.page ?? DEFAULT_PAGE_NUMBER;
  const limit = params?.limit ?? DEFAULT_PAGE_LIMIT;
  const product = params?.product?.trim() || undefined;
  const normalized = normalizeParams({ page, limit, product });

  return useQuery<PaginatedResponse<ReviewDto>, Error>({
    queryKey: queryKeys.reviews.adminList(normalized),
    queryFn: () =>
      adminReviewsService.list({
        page,
        limit,
        product,
      }),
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
