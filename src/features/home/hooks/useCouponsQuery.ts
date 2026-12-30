import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/services/query/query-keys';

import { HOME_QUERY_TIMING } from '../constants';
import { homeService } from '../services';
import type { CouponDto, CouponsListParams } from '../types';

export function useCouponsQuery(params: CouponsListParams = {}) {
  return useQuery<CouponDto[]>({
    queryKey: queryKeys.coupons.list({ ...params }),
    queryFn: () => homeService.getActiveCoupons(params),
    staleTime: HOME_QUERY_TIMING.STALE_TIME_MS,
    gcTime: HOME_QUERY_TIMING.GC_TIME_MS,
  });
}
