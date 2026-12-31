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

import { CATEGORIES_QUERY_TIMINGS } from '../constants';
import { categoriesService } from '../services';
import type { CategoriesListParams, CategoryDto } from '../types';

export type InfiniteCategoriesParams = Omit<CategoriesListParams, 'page'>;

function normalizeParams(params?: InfiniteCategoriesParams): Record<string, unknown> {
  const search = params?.search?.trim();
  return {
    limit: params?.limit ?? DEFAULT_PAGE_LIMIT,
    ...(search ? { search } : {}),
  };
}

export function getInfiniteCategoriesQueryKey(params?: InfiniteCategoriesParams) {
  return queryKeys.categories.infinite(normalizeParams(params));
}

export function useInfiniteCategoriesQuery(
  params?: InfiniteCategoriesParams,
): UseInfiniteQueryResult<InfiniteData<PaginatedResponse<CategoryDto>, number>> {
  const limit = params?.limit ?? DEFAULT_PAGE_LIMIT;
  const search = params?.search?.trim() || undefined;
  const normalized = normalizeParams({ limit, search });

  return useInfiniteQuery<
    PaginatedResponse<CategoryDto>,
    Error,
    InfiniteData<PaginatedResponse<CategoryDto>, number>,
    ReturnType<typeof queryKeys.categories.infinite>,
    number
  >({
    queryKey: queryKeys.categories.infinite(normalized),
    initialPageParam: DEFAULT_PAGE_NUMBER,
    queryFn: ({ pageParam }) =>
      categoriesService.getCategories({
        page: pageParam,
        limit,
        search,
      }),
    getNextPageParam: getNextPageParamFromMeta,
    placeholderData: keepPreviousData,
    staleTime: CATEGORIES_QUERY_TIMINGS.STALE_TIME_MS,
    gcTime: CATEGORIES_QUERY_TIMINGS.GC_TIME_MS,
  });
}
