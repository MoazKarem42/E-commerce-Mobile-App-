import { type InfiniteData, keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';

import { getNextPageParamFromMeta } from '@/services/query/pagination';
import { queryKeys } from '@/services/query/query-keys';
import type { PaginatedResponse } from '@/types/common';

import { BLOGS_PAGINATION, BLOGS_QUERY_TIMING } from '../constants';
import { blogsService, normalizeBlogsListParams } from '../services';
import type { BlogDto, BlogsListParams } from '../types';

export function buildInfiniteBlogsFilterKey(
  params?: Omit<BlogsListParams, 'page'>,
): Omit<BlogsListParams, 'page'> {
  const normalized = normalizeBlogsListParams({
    ...params,
    limit: params?.limit ?? BLOGS_PAGINATION.DEFAULT_LIMIT,
  });
  const { page: _ignoredPage, ...filterKey } = normalized;
  return filterKey;
}

export function getInfiniteBlogsQueryKey(params?: Omit<BlogsListParams, 'page'>) {
  return queryKeys.blogs.infinite(buildInfiniteBlogsFilterKey(params) as Record<string, unknown>);
}

export function useInfiniteBlogsQuery(params?: Omit<BlogsListParams, 'page'>) {
  const filterKey = buildInfiniteBlogsFilterKey(params);

  return useInfiniteQuery<
    PaginatedResponse<BlogDto>,
    Error,
    InfiniteData<PaginatedResponse<BlogDto>, number>,
    ReturnType<typeof queryKeys.blogs.infinite>,
    number
  >({
    queryKey: queryKeys.blogs.infinite(filterKey as Record<string, unknown>),
    initialPageParam: BLOGS_PAGINATION.INITIAL_PAGE,
    queryFn: ({ pageParam }) =>
      blogsService.getBlogs({
        ...filterKey,
        page: pageParam,
      }),
    getNextPageParam: getNextPageParamFromMeta,
    placeholderData: keepPreviousData,
    staleTime: BLOGS_QUERY_TIMING.STALE_TIME_MS,
    gcTime: BLOGS_QUERY_TIMING.GC_TIME_MS,
  });
}
