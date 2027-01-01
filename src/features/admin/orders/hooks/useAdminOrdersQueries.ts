import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { DEFAULT_PAGE_NUMBER } from '@/constants/pagination';
import { queryKeys } from '@/services/query/query-keys';
import type { PaginatedResponse } from '@/types/common';

import { ADMIN_ORDERS_DEFAULTS } from '../constants';
import { adminOrdersService } from '../services';
import type { AdminOrdersQueryParams, OrderDto } from '../types';

export function buildAdminOrdersFilterKey(params?: AdminOrdersQueryParams): AdminOrdersQueryParams {
  return {
    page: params?.page ?? DEFAULT_PAGE_NUMBER,
    limit: params?.limit ?? ADMIN_ORDERS_DEFAULTS.PAGE_LIMIT,
    ...(params?.isDelivered ? { isDelivered: params.isDelivered } : {}),
    ...(params?.isPaid ? { isPaid: params.isPaid } : {}),
    ...(params?.isCancelled ? { isCancelled: params.isCancelled } : {}),
  };
}

export function buildAdminOrdersQueryKey(params?: AdminOrdersQueryParams) {
  const filterKey = buildAdminOrdersFilterKey(params);
  return queryKeys.orders.adminList(filterKey as Record<string, unknown>);
}

export function useAdminOrdersListQuery(params?: AdminOrdersQueryParams) {
  const filterKey = buildAdminOrdersFilterKey(params);

  return useQuery<PaginatedResponse<OrderDto>, Error>({
    queryKey: queryKeys.orders.adminList(filterKey as Record<string, unknown>),
    queryFn: () => adminOrdersService.list(filterKey),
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
