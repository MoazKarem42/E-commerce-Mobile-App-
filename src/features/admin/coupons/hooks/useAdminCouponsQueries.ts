import {
  type InfiniteData,
  keepPreviousData,
  useInfiniteQuery,
  type UseInfiniteQueryResult,
  useQuery,
  type UseQueryResult,
} from '@tanstack/react-query';

import { DEFAULT_PAGE_LIMIT, DEFAULT_PAGE_NUMBER } from '@/constants/pagination';
import { queryKeys } from '@/services/query/query-keys';

import { ADMIN_COUPONS_QUERY_TIMINGS } from '../constants';
import { adminCouponsService } from '../services';
import type { AdminCouponsListPage, AdminCouponsListParams, CouponDto } from '../types';

export type AdminInfiniteCouponsParams = Omit<AdminCouponsListParams, 'page'>;

function normalizeParams(params?: AdminInfiniteCouponsParams): Record<string, unknown> {
  const search = params?.search?.trim();
  return {
    limit: params?.limit ?? DEFAULT_PAGE_LIMIT,
    ...(search ? { search } : {}),
  };
}

export function getAdminInfiniteCouponsQueryKey(params?: AdminInfiniteCouponsParams) {
  return queryKeys.coupons.infinite(normalizeParams(params));
}

export function useAdminInfiniteCouponsQuery(
  params?: AdminInfiniteCouponsParams,
): UseInfiniteQueryResult<InfiniteData<AdminCouponsListPage, number>> {
  const limit = params?.limit ?? DEFAULT_PAGE_LIMIT;
  const search = params?.search?.trim() || undefined;
  const normalized = normalizeParams({ limit, search });

  return useInfiniteQuery<
    AdminCouponsListPage,
    Error,
    InfiniteData<AdminCouponsListPage, number>,
    ReturnType<typeof queryKeys.coupons.infinite>,
    number
  >({
    queryKey: queryKeys.coupons.infinite(normalized),
    initialPageParam: DEFAULT_PAGE_NUMBER,
    queryFn: ({ pageParam }) =>
      adminCouponsService.list({
        page: pageParam,
        limit,
        search,
      }),
    getNextPageParam: (lastPage) => (lastPage.hasNextPage ? lastPage.page + 1 : undefined),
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
