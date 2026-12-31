import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/services/query/query-keys';

import { CONTENT_QUERY_TIMING } from '../constants';
import { contentService } from '../services';
import type { AboutSectionDto } from '../types';

export function useAboutQuery() {
  return useQuery<AboutSectionDto[]>({
    queryKey: queryKeys.content.about(),
    queryFn: () => contentService.getAboutSections(),
    staleTime: CONTENT_QUERY_TIMING.STALE_TIME_MS,
    gcTime: CONTENT_QUERY_TIMING.GC_TIME_MS,
  });
}
