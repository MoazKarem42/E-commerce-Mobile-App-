import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { queryKeys } from '@/services/query/query-keys';
import type { PaginatedResponse } from '@/types/common';

import { CATEGORIES_QUERY_TIMINGS } from '../constants';
import { categoriesService } from '../services';
import type { CategoriesListParams, CategoryDto } from '../types';

function normalizeParams(params?: CategoriesListParams): Record<string, unknown> {
  const search = params?.search?.trim();
  return {
    ...(params?.page !== undefined ? { page: params.page } : {}),
    ...(params?.limit !== undefined ? { limit: params.limit } : {}),
    ...(search ? { search } : {}),
  };
}

export function useCategoriesQuery(
  params?: CategoriesListParams,
): UseQueryResult<PaginatedResponse<CategoryDto>> {
  const normalized = normalizeParams(params);

  return useQuery<PaginatedResponse<CategoryDto>>({
    queryKey: queryKeys.categories.list(normalized),
    queryFn: () => categoriesService.getCategories(params),
    staleTime: CATEGORIES_QUERY_TIMINGS.STALE_TIME_MS,
    gcTime: CATEGORIES_QUERY_TIMINGS.GC_TIME_MS,
  });
}
