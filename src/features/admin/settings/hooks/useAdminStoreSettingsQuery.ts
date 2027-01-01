import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/services/query/query-keys';

import { ADMIN_SETTINGS_QUERY_TIMING } from '../constants';
import { adminSettingsService } from '../services';
import type { StoreSettingsDto } from '../types';

export function useAdminStoreSettingsQuery() {
  return useQuery<StoreSettingsDto>({
    queryKey: queryKeys.content.settings(),
    queryFn: () => adminSettingsService.getStoreSettings(),
    staleTime: ADMIN_SETTINGS_QUERY_TIMING.STALE_TIME_MS,
    gcTime: ADMIN_SETTINGS_QUERY_TIMING.GC_TIME_MS,
  });
}
