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
