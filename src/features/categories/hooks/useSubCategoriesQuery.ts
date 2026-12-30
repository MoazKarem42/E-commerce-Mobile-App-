import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { queryKeys } from '@/services/query/query-keys';
import type { PaginatedResponse } from '@/types/common';

import { CATEGORIES_QUERY_TIMINGS } from '../constants';
import { categoriesService } from '../services';
import type { SubCategoriesListParams, SubCategoryDto } from '../types';

function normalizeParams(params?: SubCategoriesListParams): Record<string, unknown> {
  const search = params?.search?.trim();
  const category = params?.category?.trim();
  return {
    ...(params?.page !== undefined ? { page: params.page } : {}),
    ...(params?.limit !== undefined ? { limit: params.limit } : {}),
    ...(search ? { search } : {}),
    ...(category ? { category } : {}),
  };
}

export function useSubCategoriesQuery(
  params?: SubCategoriesListParams,
): UseQueryResult<PaginatedResponse<SubCategoryDto>> {
  const normalized = normalizeParams(params);

  return useQuery<PaginatedResponse<SubCategoryDto>>({
    queryKey: queryKeys.subCategories.list(normalized),
    queryFn: () => categoriesService.getSubCategories(params),
    staleTime: CATEGORIES_QUERY_TIMINGS.STALE_TIME_MS,
    gcTime: CATEGORIES_QUERY_TIMINGS.GC_TIME_MS,
  });
}
