import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/services/query/query-keys';

import { COUPONS_DEFAULT_LIMIT, COUPONS_STALE_TIME_MS } from '../constants';
import { getActiveCoupons, getCouponById } from '../services';
import type { CouponDto, GetCouponsParams } from '../types';

export function useActiveCouponsQuery(params?: GetCouponsParams) {
  const queryParams = params ?? { limit: COUPONS_DEFAULT_LIMIT };

  return useQuery<CouponDto[]>({
    queryKey: queryKeys.coupons.list({ ...queryParams }),
    queryFn: () => getActiveCoupons(params),
    staleTime: COUPONS_STALE_TIME_MS,
  });
}

export function useCouponDetailQuery(couponId: string | null | undefined) {
  const normalizedId = couponId?.trim() ?? '';

  return useQuery<CouponDto>({
    queryKey: queryKeys.coupons.detail(normalizedId),
    queryFn: () => getCouponById(normalizedId),
    enabled: Boolean(normalizedId),
    staleTime: COUPONS_STALE_TIME_MS,
  });
}
