import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/services/query/query-keys';

import { BLOGS_QUERY_TIMING } from '../constants';
import { blogsService } from '../services';
import type { BlogDto } from '../types';

export function useBlogDetailQuery(idOrSlug: string | undefined) {
  const normalizedId = idOrSlug?.trim() ?? '';

  return useQuery<BlogDto>({
    queryKey: queryKeys.blogs.detail(normalizedId),
    queryFn: () => blogsService.getBlogByIdOrSlug(normalizedId),
    enabled: normalizedId.length > 0,
    staleTime: BLOGS_QUERY_TIMING.DETAIL_STALE_TIME_MS,
    gcTime: BLOGS_QUERY_TIMING.GC_TIME_MS,
  });
}
