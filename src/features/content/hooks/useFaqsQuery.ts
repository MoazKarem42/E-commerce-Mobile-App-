import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/services/query/query-keys';

import { CONTENT_QUERY_TIMING } from '../constants';
import { contentService } from '../services';
import type { FaqDto } from '../types';

export function useFaqsQuery() {
  return useQuery<FaqDto[]>({
    queryKey: queryKeys.content.faqs(),
    queryFn: () => contentService.getFaqs(),
    staleTime: CONTENT_QUERY_TIMING.STALE_TIME_MS,
    gcTime: CONTENT_QUERY_TIMING.GC_TIME_MS,
  });
}
