import { keepPreviousData, useQuery, type UseQueryResult } from '@tanstack/react-query';

import { DEFAULT_PAGE_LIMIT, DEFAULT_PAGE_NUMBER } from '@/constants/pagination';
import { queryKeys } from '@/services/query/query-keys';

import { ADMIN_COUPONS_QUERY_TIMINGS } from '../constants';
import { adminCouponsService } from '../services';
import type { AdminCouponsListPage, AdminCouponsListParams, CouponDto } from '../types';

function normalizeParams(params?: AdminCouponsListParams): Record<string, unknown> {
  const search = params?.search?.trim();
  return {
    page: params?.page ?? DEFAULT_PAGE_NUMBER,
    limit: params?.limit ?? DEFAULT_PAGE_LIMIT,
    ...(search ? { search } : {}),
  };
}

export function getAdminCouponsListQueryKey(params?: AdminCouponsListParams) {
  return queryKeys.coupons.list(normalizeParams(params));
}

export function useAdminCouponsListQuery(
  params?: AdminCouponsListParams,
): UseQueryResult<AdminCouponsListPage, Error> {
  const page = params?.page ?? DEFAULT_PAGE_NUMBER;
  const limit = params?.limit ?? DEFAULT_PAGE_LIMIT;
  const search = params?.search?.trim() || undefined;
  const normalized = normalizeParams({ page, limit, search });

  return useQuery<AdminCouponsListPage, Error>({
    queryKey: queryKeys.coupons.list(normalized),
    queryFn: () =>
      adminCouponsService.list({
        page,
        limit,
        search,
      }),
    placeholderData: keepPreviousData,
    staleTime: ADMIN_COUPONS_QUERY_TIMINGS.STALE_TIME_MS,
    gcTime: ADMIN_COUPONS_QUERY_TIMINGS.GC_TIME_MS,
  });
}

export function useAdminCouponQuery(id: string | undefined): UseQueryResult<CouponDto, Error> {
  const couponId = id?.trim() ?? '';

  return useQuery<CouponDto, Error>({
    queryKey: queryKeys.coupons.detail(couponId),
    queryFn: () => adminCouponsService.getById(couponId),
    enabled: couponId.length > 0,
    staleTime: ADMIN_COUPONS_QUERY_TIMINGS.STALE_TIME_MS,
    gcTime: ADMIN_COUPONS_QUERY_TIMINGS.GC_TIME_MS,
  });
}
