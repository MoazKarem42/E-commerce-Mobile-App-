import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { queryKeys } from '@/services/query/query-keys';
import type { PaginatedResponse } from '@/types/common';

import { BRANDS_QUERY_TIMINGS } from '../constants';
import { brandsService } from '../services';
import type { BrandDto, BrandsListParams } from '../types';

function normalizeParams(params?: BrandsListParams): Record<string, unknown> {
  const search = params?.search?.trim();
  return {
    ...(params?.page !== undefined ? { page: params.page } : {}),
    ...(params?.limit !== undefined ? { limit: params.limit } : {}),
    ...(search ? { search } : {}),
  };
}

export function useBrandsQuery(
  params?: BrandsListParams,
): UseQueryResult<PaginatedResponse<BrandDto>> {
  const normalized = normalizeParams(params);

  return useQuery<PaginatedResponse<BrandDto>>({
    queryKey: queryKeys.brands.list(normalized),
    queryFn: () => brandsService.getBrands(params),
    staleTime: BRANDS_QUERY_TIMINGS.STALE_TIME_MS,
    gcTime: BRANDS_QUERY_TIMINGS.GC_TIME_MS,
  });
}
