import {
  type InfiniteData,
  keepPreviousData,
  useInfiniteQuery,
  type UseInfiniteQueryResult,
} from '@tanstack/react-query';

import { DEFAULT_PAGE_LIMIT, DEFAULT_PAGE_NUMBER } from '@/constants/pagination';
import { getNextPageParamFromMeta } from '@/services/query/pagination';
import { queryKeys } from '@/services/query/query-keys';
import type { PaginatedResponse } from '@/types/common';

import { BRANDS_QUERY_TIMINGS } from '../constants';
import { brandsService } from '../services';
import type { BrandDto, BrandsListParams } from '../types';

export type InfiniteBrandsParams = Omit<BrandsListParams, 'page'>;

function normalizeParams(params?: InfiniteBrandsParams): Record<string, unknown> {
  const search = params?.search?.trim();
  return {
    limit: params?.limit ?? DEFAULT_PAGE_LIMIT,
    ...(search ? { search } : {}),
  };
}

export function getInfiniteBrandsQueryKey(params?: InfiniteBrandsParams) {
  return queryKeys.brands.infinite(normalizeParams(params));
}

export function useInfiniteBrandsQuery(
  params?: InfiniteBrandsParams,
): UseInfiniteQueryResult<InfiniteData<PaginatedResponse<BrandDto>, number>> {
  const limit = params?.limit ?? DEFAULT_PAGE_LIMIT;
  const search = params?.search?.trim() || undefined;
  const normalized = normalizeParams({ limit, search });

  return useInfiniteQuery<
    PaginatedResponse<BrandDto>,
    Error,
    InfiniteData<PaginatedResponse<BrandDto>, number>,
    ReturnType<typeof queryKeys.brands.infinite>,
    number
  >({
    queryKey: queryKeys.brands.infinite(normalized),
    initialPageParam: DEFAULT_PAGE_NUMBER,
    queryFn: ({ pageParam }) =>
      brandsService.getBrands({
        page: pageParam,
        limit,
        search,
      }),
    getNextPageParam: getNextPageParamFromMeta,
    placeholderData: keepPreviousData,
    staleTime: BRANDS_QUERY_TIMINGS.STALE_TIME_MS,
    gcTime: BRANDS_QUERY_TIMINGS.GC_TIME_MS,
  });
}
