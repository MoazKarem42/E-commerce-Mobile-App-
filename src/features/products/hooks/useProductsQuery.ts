import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/services/query/query-keys';
import type { PaginatedResponse } from '@/types/common';

import { PRODUCTS_DEFAULTS } from '../constants';
import { normalizeProductListParams, productsService } from '../services';
import type { ProductListItemDto, ProductListParams } from '../types';

export function useProductsQuery(params?: ProductListParams) {
  const normalized = normalizeProductListParams(params);

  return useQuery<PaginatedResponse<ProductListItemDto>>({
    queryKey: queryKeys.products.list(normalized as Record<string, unknown>),
    queryFn: () => productsService.getProducts(normalized),
    placeholderData: keepPreviousData,
    staleTime: PRODUCTS_DEFAULTS.STALE_TIME_LIST_MS,
    gcTime: PRODUCTS_DEFAULTS.GC_TIME_MS,
  });
}
