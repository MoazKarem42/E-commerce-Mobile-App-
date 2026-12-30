import { type InfiniteData, keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';

import { getNextPageParamFromMeta } from '@/services/query/pagination';
import { queryKeys } from '@/services/query/query-keys';
import type { PaginatedResponse } from '@/types/common';

import { PRODUCTS_DEFAULTS } from '../constants';
import { normalizeProductListParams, productsService } from '../services';
import type { ProductListItemDto, ProductListParams } from '../types';

export function useInfiniteProductsQuery(params?: Omit<ProductListParams, 'page'>) {
  const normalized = normalizeProductListParams({
    ...params,
    limit: params?.limit ?? PRODUCTS_DEFAULTS.PAGE_LIMIT,
  });
  // Ensure `page` is never stored inside the infinite query key.
  const { page: _ignoredPage, ...filterKey } = normalized;

  return useInfiniteQuery<
    PaginatedResponse<ProductListItemDto>,
    Error,
    InfiniteData<PaginatedResponse<ProductListItemDto>, number>,
    ReturnType<typeof queryKeys.products.infinite>,
    number
  >({
    queryKey: queryKeys.products.infinite(filterKey as Record<string, unknown>),
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      productsService.getProducts({
        ...filterKey,
        page: pageParam,
      }),
    getNextPageParam: getNextPageParamFromMeta,
    placeholderData: keepPreviousData,
    staleTime: PRODUCTS_DEFAULTS.STALE_TIME_LIST_MS,
    gcTime: PRODUCTS_DEFAULTS.GC_TIME_MS,
  });
}
