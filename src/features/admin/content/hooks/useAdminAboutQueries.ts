import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { queryKeys } from '@/services/query/query-keys';

import { ADMIN_CONTENT_QUERY_TIMING } from '../constants';
import { adminContentService } from '../services';
import type { AboutSectionDto } from '../types';

export function useAdminAboutQuery(): UseQueryResult<AboutSectionDto[]> {
  return useQuery<AboutSectionDto[]>({
    queryKey: queryKeys.content.about(),
    queryFn: () => adminContentService.listAboutSections(),
    staleTime: ADMIN_CONTENT_QUERY_TIMING.STALE_TIME_MS,
    gcTime: ADMIN_CONTENT_QUERY_TIMING.GC_TIME_MS,
  });
}
