import type { ApiPaginatedResponse } from '@/types/api';
import type { PaginatedResponse } from '@/types/common';

/**
 * Shared TanStack Query `getNextPageParam` helper for cursorless page-based endpoints.
 */
export function getNextPageParamFromMeta<TItem>(
  lastPage: PaginatedResponse<TItem>,
): number | undefined {
  if (!lastPage.meta.hasNextPage) {
    return undefined;
  }
  return lastPage.meta.page + 1;
}

/**
 * Flattens pages returned from `useInfiniteQuery` into a single array for FlashList / FlatList.
 */
export function flattenPaginatedPages<TItem>(
  pages: readonly PaginatedResponse<TItem>[] | undefined,
): TItem[] {
  if (!pages || pages.length === 0) {
    return [];
  }
  return pages.flatMap((page) => page.items);
}

/**
 * Maps backend `ApiPaginatedResponse` shape into the app's `PaginatedResponse` contract.
 */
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
