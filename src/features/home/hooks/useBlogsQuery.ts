import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/services/query/query-keys';
import type { PaginatedResponse } from '@/types/common';

import { HOME_QUERY_TIMING } from '../constants';
import { homeService } from '../services';
import type { BlogDto, BlogsListParams } from '../types';

export function useBlogsQuery(params: BlogsListParams = {}) {
  return useQuery<PaginatedResponse<BlogDto>>({
    queryKey: queryKeys.blogs.list({ ...params }),
    queryFn: () => homeService.getBlogs(params),
    staleTime: HOME_QUERY_TIMING.STALE_TIME_MS,
    gcTime: HOME_QUERY_TIMING.GC_TIME_MS,
  });
}
