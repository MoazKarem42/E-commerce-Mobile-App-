import {
  type InfiniteData,
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from '@tanstack/react-query';

import { DEFAULT_PAGE_NUMBER } from '@/constants/pagination';
import { getNextPageParamFromMeta } from '@/services/query/pagination';
import { queryKeys } from '@/services/query/query-keys';
import type { PaginatedResponse } from '@/types/common';

import { ADMIN_ORDERS_DEFAULTS } from '../constants';
import { adminOrdersService } from '../services';
import type { AdminOrdersQueryParams, OrderDto } from '../types';

export function buildAdminOrdersFilterKey(
  params?: Omit<AdminOrdersQueryParams, 'page'>,
): Omit<AdminOrdersQueryParams, 'page'> {
  return {
    limit: params?.limit ?? ADMIN_ORDERS_DEFAULTS.PAGE_LIMIT,
    ...(params?.isDelivered ? { isDelivered: params.isDelivered } : {}),
    ...(params?.isPaid ? { isPaid: params.isPaid } : {}),
    ...(params?.isCancelled ? { isCancelled: params.isCancelled } : {}),
  };
}

export function buildAdminOrdersQueryKey(params?: Omit<AdminOrdersQueryParams, 'page'>) {
  const filterKey = buildAdminOrdersFilterKey(params);
  return queryKeys.orders.adminInfinite(filterKey as Record<string, unknown>);
}

export function useAdminOrdersInfiniteQuery(params?: Omit<AdminOrdersQueryParams, 'page'>) {
  const filterKey = buildAdminOrdersFilterKey(params);

  return useInfiniteQuery<
    PaginatedResponse<OrderDto>,
    Error,
    InfiniteData<PaginatedResponse<OrderDto>, number>,
    ReturnType<typeof queryKeys.orders.adminInfinite>,
    number
  >({
    queryKey: queryKeys.orders.adminInfinite(filterKey as Record<string, unknown>),
    initialPageParam: DEFAULT_PAGE_NUMBER,
    queryFn: ({ pageParam }) =>
      adminOrdersService.list({
        ...filterKey,
        page: pageParam,
      }),
    getNextPageParam: getNextPageParamFromMeta,
    placeholderData: keepPreviousData,
    staleTime: ADMIN_ORDERS_DEFAULTS.STALE_TIME_LIST_MS,
    gcTime: ADMIN_ORDERS_DEFAULTS.GC_TIME_MS,
  });
}

export function useAdminOrderDetailQuery(orderId: string | undefined) {
  const trimmedId = orderId?.trim();

  return useQuery<OrderDto>({
    queryKey: queryKeys.orders.detail(trimmedId ?? ''),
    queryFn: () => adminOrdersService.getById(trimmedId ?? ''),
    enabled: Boolean(trimmedId),
    staleTime: ADMIN_ORDERS_DEFAULTS.STALE_TIME_DETAIL_MS,
    gcTime: ADMIN_ORDERS_DEFAULTS.GC_TIME_MS,
  });
}
