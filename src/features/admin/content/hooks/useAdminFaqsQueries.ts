import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { queryKeys } from '@/services/query/query-keys';

import { ADMIN_CONTENT_QUERY_TIMING } from '../constants';
import { adminContentService } from '../services';
import type { FaqDto } from '../types';

export interface UseAdminFaqsQueryOptions {
  enabled?: boolean;
}

export function useAdminFaqsQuery(options?: UseAdminFaqsQueryOptions): UseQueryResult<FaqDto[]> {
  return useQuery<FaqDto[]>({
    queryKey: queryKeys.content.faqs(),
    queryFn: () => adminContentService.listFaqs(),
    enabled: options?.enabled ?? true,
    staleTime: ADMIN_CONTENT_QUERY_TIMING.STALE_TIME_MS,
    gcTime: ADMIN_CONTENT_QUERY_TIMING.GC_TIME_MS,
  });
}
