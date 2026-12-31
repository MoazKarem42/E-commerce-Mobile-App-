import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/services/query/query-keys';
import type { PaginatedResponse } from '@/types/common';

import { BLOGS_QUERY_TIMING } from '../constants';
import { blogsService, normalizeBlogsListParams } from '../services';
import type { BlogDto, BlogsListParams } from '../types';

export function useBlogsQuery(params: BlogsListParams = {}) {
  const normalized = normalizeBlogsListParams(params);

  return useQuery<PaginatedResponse<BlogDto>>({
    queryKey: queryKeys.blogs.list({ ...normalized }),
    queryFn: () => blogsService.getBlogs(normalized),
    staleTime: BLOGS_QUERY_TIMING.STALE_TIME_MS,
    gcTime: BLOGS_QUERY_TIMING.GC_TIME_MS,
  });
}
