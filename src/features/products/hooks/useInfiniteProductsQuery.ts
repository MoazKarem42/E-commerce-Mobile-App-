import { type InfiniteData, keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';

import { DEFAULT_PAGE_LIMIT, DEFAULT_PAGE_NUMBER } from '@/constants/pagination';
import { getNextPageParamFromMeta } from '@/services/query/pagination';
import { queryKeys } from '@/services/query/query-keys';
import type { PaginatedResponse } from '@/types/common';

import { PRODUCTS_DEFAULTS } from '../constants';
import { normalizeProductListParams, productsService } from '../services';
import type { ProductListItemDto, ProductListParams } from '../types';

export function buildInfiniteProductsFilterKey(
  params?: Omit<ProductListParams, 'page'>,
): Omit<ProductListParams, 'page'> {
  const normalized = normalizeProductListParams({
    ...params,
    limit: params?.limit ?? DEFAULT_PAGE_LIMIT,
  });
  const { page: _ignoredPage, ...filterKey } = normalized;
  return filterKey;
}

export function getInfiniteProductsQueryKey(params?: Omit<ProductListParams, 'page'>) {
  return queryKeys.products.infinite(
    buildInfiniteProductsFilterKey(params) as Record<string, unknown>,
  );
}

export function useInfiniteProductsQuery(params?: Omit<ProductListParams, 'page'>) {
  const filterKey = buildInfiniteProductsFilterKey(params);

  return useInfiniteQuery<
    PaginatedResponse<ProductListItemDto>,
    Error,
    InfiniteData<PaginatedResponse<ProductListItemDto>, number>,
    ReturnType<typeof queryKeys.products.infinite>,
    number
  >({
    queryKey: queryKeys.products.infinite(filterKey as Record<string, unknown>),
    initialPageParam: DEFAULT_PAGE_NUMBER,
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
