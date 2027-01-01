import { keepPreviousData, useQuery, type UseQueryResult } from '@tanstack/react-query';

import { DEFAULT_PAGE_LIMIT, DEFAULT_PAGE_NUMBER } from '@/constants/pagination';
import { queryKeys } from '@/services/query/query-keys';
import type { PaginatedResponse } from '@/types/common';

import { ADMIN_BRANDS_QUERY_TIMINGS } from '../constants';
import { adminBrandsService } from '../services';
import type { AdminBrandsListParams, BrandDto } from '../types';

function normalizeParams(params?: AdminBrandsListParams): Record<string, unknown> {
  const search = params?.search?.trim();
  return {
    page: params?.page ?? DEFAULT_PAGE_NUMBER,
    limit: params?.limit ?? DEFAULT_PAGE_LIMIT,
    ...(search ? { search } : {}),
  };
}

export function getAdminBrandsListQueryKey(params?: AdminBrandsListParams) {
  return queryKeys.brands.list(normalizeParams(params));
}

export function useAdminBrandsListQuery(
  params?: AdminBrandsListParams,
): UseQueryResult<PaginatedResponse<BrandDto>, Error> {
  const page = params?.page ?? DEFAULT_PAGE_NUMBER;
  const limit = params?.limit ?? DEFAULT_PAGE_LIMIT;
  const search = params?.search?.trim() || undefined;
  const normalized = normalizeParams({ page, limit, search });

  return useQuery<PaginatedResponse<BrandDto>, Error>({
    queryKey: queryKeys.brands.list(normalized),
    queryFn: () =>
      adminBrandsService.list({
        page,
        limit,
        search,
      }),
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
