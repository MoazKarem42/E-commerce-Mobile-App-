import { keepPreviousData, useQuery, type UseQueryResult } from '@tanstack/react-query';

import { DEFAULT_PAGE_LIMIT, DEFAULT_PAGE_NUMBER } from '@/constants/pagination';
import { queryKeys } from '@/services/query/query-keys';
import type { PaginatedResponse } from '@/types/common';

import { ADMIN_BLOGS_PAGINATION, ADMIN_BLOGS_QUERY_TIMINGS } from '../constants';
import { adminBlogsService } from '../services';
import type { AdminBlogsListParams, BlogDto } from '../types';

function normalizeParams(params?: AdminBlogsListParams): Record<string, unknown> {
  const page = params?.page ?? DEFAULT_PAGE_NUMBER;
  const limit = params?.limit ?? DEFAULT_PAGE_LIMIT;
  const search = params?.search?.trim();
  const category = params?.category?.trim();

  return {
    page,
    limit,
    ...(search ? { search } : {}),
    ...(category ? { category } : {}),
  };
}

export function getAdminBlogsListQueryKey(params?: AdminBlogsListParams) {
  return queryKeys.blogs.list(normalizeParams(params));
}

export function useAdminBlogsQuery(
  params?: AdminBlogsListParams,
): UseQueryResult<PaginatedResponse<BlogDto>, Error> {
  const page = params?.page ?? DEFAULT_PAGE_NUMBER;
  const limit = params?.limit ?? DEFAULT_PAGE_LIMIT;
  const search = params?.search?.trim() || undefined;
  const category = params?.category?.trim() || undefined;
  const normalized = normalizeParams({ page, limit, search, category });

  return useQuery<PaginatedResponse<BlogDto>, Error>({
    queryKey: queryKeys.blogs.list(normalized),
    queryFn: () =>
      adminBlogsService.list({
        page,
        limit,
        search,
        category,
      }),
    placeholderData: keepPreviousData,
    staleTime: ADMIN_BLOGS_QUERY_TIMINGS.STALE_TIME_MS,
    gcTime: ADMIN_BLOGS_QUERY_TIMINGS.GC_TIME_MS,
  });
}

export function useAdminBlogCategoriesQuery(): UseQueryResult<PaginatedResponse<BlogDto>, Error> {
  return useQuery<PaginatedResponse<BlogDto>, Error>({
    queryKey: getAdminBlogsListQueryKey({
      page: ADMIN_BLOGS_PAGINATION.INITIAL_PAGE,
      limit: ADMIN_BLOGS_PAGINATION.CATEGORY_SEED_LIMIT,
    }),
    queryFn: () =>
      adminBlogsService.list({
        page: ADMIN_BLOGS_PAGINATION.INITIAL_PAGE,
        limit: ADMIN_BLOGS_PAGINATION.CATEGORY_SEED_LIMIT,
      }),
    staleTime: ADMIN_BLOGS_QUERY_TIMINGS.STALE_TIME_MS,
    gcTime: ADMIN_BLOGS_QUERY_TIMINGS.GC_TIME_MS,
  });
}

export function useAdminBlogQuery(id: string | undefined): UseQueryResult<BlogDto, Error> {
  const blogId = id?.trim() ?? '';

  return useQuery<BlogDto, Error>({
    queryKey: queryKeys.blogs.detail(blogId),
    queryFn: () => adminBlogsService.getById(blogId),
    enabled: blogId.length > 0,
    staleTime: ADMIN_BLOGS_QUERY_TIMINGS.STALE_TIME_MS,
    gcTime: ADMIN_BLOGS_QUERY_TIMINGS.GC_TIME_MS,
  });
}
