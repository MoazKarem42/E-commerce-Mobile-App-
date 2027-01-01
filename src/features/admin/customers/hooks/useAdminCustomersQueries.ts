import { keepPreviousData, useQuery, type UseQueryResult } from '@tanstack/react-query';

import { DEFAULT_PAGE_LIMIT, DEFAULT_PAGE_NUMBER } from '@/constants/pagination';
import { queryKeys } from '@/services/query/query-keys';
import type { PaginatedResponse } from '@/types/common';

import { ADMIN_CUSTOMERS_QUERY_TIMINGS } from '../constants';
import { adminCustomersService } from '../services';
import type { AdminCustomersListParams, AuthUser } from '../types';

function normalizeParams(params?: AdminCustomersListParams): Record<string, unknown> {
  const search = params?.search?.trim();
  return {
    page: params?.page ?? DEFAULT_PAGE_NUMBER,
    limit: params?.limit ?? DEFAULT_PAGE_LIMIT,
    ...(search ? { search } : {}),
  };
}

export function getAdminCustomersListQueryKey(params?: AdminCustomersListParams) {
  return queryKeys.admin.users.list(normalizeParams(params));
}

export function useAdminCustomersListQuery(
  params?: AdminCustomersListParams,
): UseQueryResult<PaginatedResponse<AuthUser>, Error> {
  const page = params?.page ?? DEFAULT_PAGE_NUMBER;
  const limit = params?.limit ?? DEFAULT_PAGE_LIMIT;
  const search = params?.search?.trim() || undefined;
  const normalized = normalizeParams({ page, limit, search });

  return useQuery<PaginatedResponse<AuthUser>, Error>({
    queryKey: queryKeys.admin.users.list(normalized),
    queryFn: () =>
      adminCustomersService.list({
        page,
        limit,
        search,
      }),
    placeholderData: keepPreviousData,
    staleTime: ADMIN_CUSTOMERS_QUERY_TIMINGS.STALE_TIME_MS,
    gcTime: ADMIN_CUSTOMERS_QUERY_TIMINGS.GC_TIME_MS,
  });
}

export function useAdminCustomerQuery(id: string | undefined): UseQueryResult<AuthUser, Error> {
  const customerId = id?.trim() ?? '';

  return useQuery<AuthUser, Error>({
    queryKey: queryKeys.admin.users.detail(customerId),
    queryFn: () => adminCustomersService.getById(customerId),
    enabled: customerId.length > 0,
    staleTime: ADMIN_CUSTOMERS_QUERY_TIMINGS.STALE_TIME_MS,
    gcTime: ADMIN_CUSTOMERS_QUERY_TIMINGS.GC_TIME_MS,
  });
}
