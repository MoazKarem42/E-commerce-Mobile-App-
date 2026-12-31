import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/services/query/query-keys';

import { CONTENT_QUERY_TIMING } from '../constants';
import { contentService } from '../services';
import type { StoreSettingsDto } from '../types';

export function useStoreSettingsQuery() {
  return useQuery<StoreSettingsDto>({
    queryKey: queryKeys.content.settings(),
    queryFn: () => contentService.getStoreSettings(),
    staleTime: CONTENT_QUERY_TIMING.STALE_TIME_MS,
    gcTime: CONTENT_QUERY_TIMING.GC_TIME_MS,
  });
}
