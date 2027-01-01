import {
  type InfiniteData,
  keepPreviousData,
  useInfiniteQuery,
  type UseInfiniteQueryResult,
  useQuery,
  type UseQueryResult,
} from '@tanstack/react-query';

import { DEFAULT_PAGE_LIMIT, DEFAULT_PAGE_NUMBER } from '@/constants/pagination';
import { getNextPageParamFromMeta } from '@/services/query/pagination';
import { queryKeys } from '@/services/query/query-keys';
import type { PaginatedResponse } from '@/types/common';

import { ADMIN_CUSTOMERS_QUERY_TIMINGS } from '../constants';
import { adminCustomersService } from '../services';
import type { AdminCustomersListParams, AuthUser } from '../types';

export type AdminInfiniteCustomersParams = Omit<AdminCustomersListParams, 'page'>;

function normalizeParams(params?: AdminInfiniteCustomersParams): Record<string, unknown> {
  const search = params?.search?.trim();
  return {
    limit: params?.limit ?? DEFAULT_PAGE_LIMIT,
    ...(search ? { search } : {}),
  };
}

export function getAdminInfiniteCustomersQueryKey(params?: AdminInfiniteCustomersParams) {
  return queryKeys.admin.users.infinite(normalizeParams(params));
}

export function useAdminInfiniteCustomersQuery(
  params?: AdminInfiniteCustomersParams,
): UseInfiniteQueryResult<InfiniteData<PaginatedResponse<AuthUser>, number>> {
  const limit = params?.limit ?? DEFAULT_PAGE_LIMIT;
  const search = params?.search?.trim() || undefined;
  const normalized = normalizeParams({ limit, search });

  return useInfiniteQuery<
    PaginatedResponse<AuthUser>,
    Error,
    InfiniteData<PaginatedResponse<AuthUser>, number>,
    ReturnType<typeof queryKeys.admin.users.infinite>,
    number
  >({
    queryKey: queryKeys.admin.users.infinite(normalized),
    initialPageParam: DEFAULT_PAGE_NUMBER,
    queryFn: ({ pageParam }) =>
      adminCustomersService.list({
        page: pageParam,
        limit,
        search,
      }),
    getNextPageParam: getNextPageParamFromMeta,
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
