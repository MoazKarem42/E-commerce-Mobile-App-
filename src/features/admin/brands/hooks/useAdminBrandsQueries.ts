import {
  type InfiniteData,
  keepPreviousData,
  useInfiniteQuery,
  type UseInfiniteQueryResult,
  useQuery,
  type UseQueryResult,
} from '@tanstack/react-query';

import { DEFAULT_PAGE_LIMIT, DEFAULT_PAGE_NUMBER } from '@/constants/pagination';
import { getNextPageParamFromMeta } from '@/services/query/pagination';
import { queryKeys } from '@/services/query/query-keys';
import type { PaginatedResponse } from '@/types/common';

import { ADMIN_BRANDS_QUERY_TIMINGS } from '../constants';
import { adminBrandsService } from '../services';
import type { AdminBrandsListParams, BrandDto } from '../types';

export type AdminInfiniteBrandsParams = Omit<AdminBrandsListParams, 'page'>;

function normalizeParams(params?: AdminInfiniteBrandsParams): Record<string, unknown> {
  const search = params?.search?.trim();
  return {
    limit: params?.limit ?? DEFAULT_PAGE_LIMIT,
    ...(search ? { search } : {}),
  };
}

export function getAdminInfiniteBrandsQueryKey(params?: AdminInfiniteBrandsParams) {
  return queryKeys.brands.infinite(normalizeParams(params));
}

export function useAdminInfiniteBrandsQuery(
  params?: AdminInfiniteBrandsParams,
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
      adminBrandsService.list({
        page: pageParam,
        limit,
        search,
      }),
    getNextPageParam: getNextPageParamFromMeta,
    placeholderData: keepPreviousData,
    staleTime: ADMIN_BRANDS_QUERY_TIMINGS.STALE_TIME_MS,
    gcTime: ADMIN_BRANDS_QUERY_TIMINGS.GC_TIME_MS,
  });
}

export function useAdminBrandQuery(id: string | undefined): UseQueryResult<BrandDto, Error> {
  const brandId = id?.trim() ?? '';

  return useQuery<BrandDto, Error>({
    queryKey: queryKeys.brands.detail(brandId),
    queryFn: () => adminBrandsService.getById(brandId),
    enabled: brandId.length > 0,
    staleTime: ADMIN_BRANDS_QUERY_TIMINGS.STALE_TIME_MS,
    gcTime: ADMIN_BRANDS_QUERY_TIMINGS.GC_TIME_MS,
  });
}
