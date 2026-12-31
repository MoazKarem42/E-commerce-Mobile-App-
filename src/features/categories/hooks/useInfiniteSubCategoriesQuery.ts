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
import type { SubCategoriesListParams, SubCategoryDto } from '../types';

export type InfiniteSubCategoriesParams = Omit<SubCategoriesListParams, 'page'>;

function normalizeParams(params?: InfiniteSubCategoriesParams): Record<string, unknown> {
  const search = params?.search?.trim();
  const category = params?.category?.trim();
  return {
    limit: params?.limit ?? DEFAULT_PAGE_LIMIT,
    ...(search ? { search } : {}),
    ...(category ? { category } : {}),
  };
}

export function getInfiniteSubCategoriesQueryKey(params?: InfiniteSubCategoriesParams) {
  return queryKeys.subCategories.infinite(normalizeParams(params));
}

export function useInfiniteSubCategoriesQuery(
  params?: InfiniteSubCategoriesParams,
): UseInfiniteQueryResult<InfiniteData<PaginatedResponse<SubCategoryDto>, number>> {
  const limit = params?.limit ?? DEFAULT_PAGE_LIMIT;
  const search = params?.search?.trim() || undefined;
  const category = params?.category?.trim() || undefined;
  const normalized = normalizeParams({ limit, search, category });

  return useInfiniteQuery<
    PaginatedResponse<SubCategoryDto>,
    Error,
    InfiniteData<PaginatedResponse<SubCategoryDto>, number>,
    ReturnType<typeof queryKeys.subCategories.infinite>,
    number
  >({
    queryKey: queryKeys.subCategories.infinite(normalized),
    initialPageParam: DEFAULT_PAGE_NUMBER,
    queryFn: ({ pageParam }) =>
      categoriesService.getSubCategories({
        page: pageParam,
        limit,
        search,
        category,
      }),
    getNextPageParam: getNextPageParamFromMeta,
    placeholderData: keepPreviousData,
    staleTime: CATEGORIES_QUERY_TIMINGS.STALE_TIME_MS,
    gcTime: CATEGORIES_QUERY_TIMINGS.GC_TIME_MS,
  });
}
