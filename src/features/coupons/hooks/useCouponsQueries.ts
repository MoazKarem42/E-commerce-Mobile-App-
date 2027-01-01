import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { DEFAULT_PAGE_NUMBER } from '@/constants/pagination';
import { queryKeys } from '@/services/query/query-keys';

import { COUPONS_DEFAULT_LIMIT, COUPONS_STALE_TIME_MS } from '../constants';
import { getActiveCoupons, getActiveCouponsPage, getCouponById } from '../services';
import type { CouponDto, CouponsPage, GetCouponsParams } from '../types';

export function useActiveCouponsQuery(params?: GetCouponsParams) {
  const queryParams = params ?? { page: DEFAULT_PAGE_NUMBER, limit: COUPONS_DEFAULT_LIMIT };

  return useQuery<CouponDto[]>({
    queryKey: queryKeys.coupons.list({ ...queryParams }),
    queryFn: () => getActiveCoupons(params),
    staleTime: COUPONS_STALE_TIME_MS,
  });
}

export function useActiveCouponsPageQuery(params?: GetCouponsParams) {
  const page = params?.page ?? DEFAULT_PAGE_NUMBER;
  const limit = params?.limit ?? COUPONS_DEFAULT_LIMIT;
  const search = params?.search?.trim() || undefined;
  const queryParams: GetCouponsParams = {
    page,
    limit,
    ...(search ? { search } : {}),
  };

  return useQuery<CouponsPage>({
    queryKey: queryKeys.coupons.list({ ...queryParams, paginated: true }),
    queryFn: () => getActiveCouponsPage(queryParams),
    placeholderData: keepPreviousData,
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
