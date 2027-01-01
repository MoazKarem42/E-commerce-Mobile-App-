import { keepPreviousData, useQuery, type UseQueryResult } from '@tanstack/react-query';

import { DEFAULT_PAGE_LIMIT, DEFAULT_PAGE_NUMBER } from '@/constants/pagination';
import { queryKeys } from '@/services/query/query-keys';
import type { PaginatedResponse } from '@/types/common';

import { ADMIN_CONTENT_QUERY_TIMING } from '../constants';
import { adminContentService } from '../services';
import type { AdminContactMessageDto, AdminContactsListParams } from '../types';

function normalizeContactsParams(params?: AdminContactsListParams): Record<string, unknown> {
  const search = params?.search?.trim();
  return {
    page: params?.page ?? DEFAULT_PAGE_NUMBER,
    limit: params?.limit ?? DEFAULT_PAGE_LIMIT,
    ...(search ? { search } : {}),
    ...(params?.status ? { status: params.status } : {}),
    ...(params?.isRead !== undefined ? { isRead: params.isRead } : {}),
  };
}

export function useAdminContactsQuery(
  params?: AdminContactsListParams,
): UseQueryResult<PaginatedResponse<AdminContactMessageDto>> {
  const page = params?.page ?? DEFAULT_PAGE_NUMBER;
  const limit = params?.limit ?? DEFAULT_PAGE_LIMIT;
  const search = params?.search?.trim() || undefined;
  const normalized = normalizeContactsParams({
    page,
    limit,
    search,
    status: params?.status,
    isRead: params?.isRead,
  });

  return useQuery<PaginatedResponse<AdminContactMessageDto>>({
    queryKey: queryKeys.admin.contacts.list(normalized),
    queryFn: () =>
      adminContentService.listContacts({
        page,
        limit,
        search,
        status: params?.status,
        isRead: params?.isRead,
      }),
    placeholderData: keepPreviousData,
    staleTime: ADMIN_CONTENT_QUERY_TIMING.STALE_TIME_MS,
    gcTime: ADMIN_CONTENT_QUERY_TIMING.GC_TIME_MS,
  });
}

export function useAdminContactDetailQuery(
  contactId: string | undefined,
): UseQueryResult<AdminContactMessageDto> {
  const trimmedId = contactId?.trim() ?? '';

  return useQuery<AdminContactMessageDto>({
    queryKey: queryKeys.admin.contacts.detail(trimmedId),
    queryFn: () => adminContentService.getContactById(trimmedId),
    enabled: trimmedId.length > 0,
    staleTime: 0,
    gcTime: ADMIN_CONTENT_QUERY_TIMING.GC_TIME_MS,
  });
}
