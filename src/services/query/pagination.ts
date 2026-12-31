import type { InfiniteData, QueryClient, QueryKey } from '@tanstack/react-query';

import { DEFAULT_PAGE_LIMIT, DEFAULT_PAGE_NUMBER } from '@/constants/pagination';
import type { ApiPaginatedResponse } from '@/types/api';
import type { PaginatedResponse } from '@/types/common';

export function buildPaginationParams(params?: { page?: number; limit?: number }): {
  page: number;
  limit: number;
} {
  const page =
    typeof params?.page === 'number' && Number.isFinite(params.page) && params.page >= 1
      ? Math.floor(params.page)
      : DEFAULT_PAGE_NUMBER;
  const limit =
    typeof params?.limit === 'number' && Number.isFinite(params.limit) && params.limit >= 1
      ? Math.floor(params.limit)
      : DEFAULT_PAGE_LIMIT;
  return { page, limit };
}

export function getNextPageParamFromMeta<TItem>(
  lastPage: PaginatedResponse<TItem>,
): number | undefined {
  if (!lastPage.meta.hasNextPage) {
    return undefined;
  }
  return lastPage.meta.page + 1;
}

function getDefaultItemKey<TItem>(item: TItem): string | undefined {
  if (typeof item !== 'object' || item === null) {
    return undefined;
  }
  const record = item as Record<string, unknown>;
  if (typeof record._id === 'string' && record._id.length > 0) {
    return record._id;
  }
  if (typeof record.id === 'string' && record.id.length > 0) {
    return record.id;
  }
  return undefined;
}

export function flattenPaginatedPages<TItem>(
  pages: readonly PaginatedResponse<TItem>[] | undefined,
  getKey?: (item: TItem) => string,
): TItem[] {
  if (!pages || pages.length === 0) {
    return [];
  }
  const seen = new Set<string>();
  const result: TItem[] = [];
  for (const page of pages) {
    for (const item of page.items) {
      const key = getKey ? getKey(item) : getDefaultItemKey(item);
      if (key !== undefined) {
        if (seen.has(key)) {
          continue;
        }
        seen.add(key);
      }
      result.push(item);
    }
  }
  return result;
}

export async function resetInfiniteQueryToFirstPage(
  queryClient: QueryClient,
  queryKey: QueryKey,
): Promise<void> {
  const current = queryClient.getQueryData<InfiniteData<unknown>>(queryKey);
  if (current && current.pages.length > 1) {
    queryClient.setQueryData<InfiniteData<unknown>>(queryKey, {
      pages: current.pages.slice(0, 1),
      pageParams: current.pageParams.slice(0, 1),
    });
  }
  await queryClient.refetchQueries({ queryKey, exact: true });
}

export function toPaginatedResponse<TData>(
  response: ApiPaginatedResponse<TData>,
): PaginatedResponse<TData> {
  const { count, page, limit, totalPages } = response.pagination;
  return {
    items: response.data,
    meta: {
      page,
      limit,
      totalItems: count,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  };
}
