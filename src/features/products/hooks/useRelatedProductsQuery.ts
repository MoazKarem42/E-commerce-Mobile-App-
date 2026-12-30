import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/services/query/query-keys';

import { PRODUCTS_DEFAULTS } from '../constants';
import { productsService } from '../services';
import type { ProductListItemDto } from '../types';

export function useRelatedProductsQuery(
  categoryId: string | undefined,
  excludeProductId: string | undefined,
  limit: number = PRODUCTS_DEFAULTS.RELATED_LIMIT,
) {
  const trimmedCategory = categoryId?.trim();
  const trimmedExclude = excludeProductId?.trim() ?? '';

  return useQuery<ProductListItemDto[]>({
    queryKey: queryKeys.products.related(trimmedCategory ?? '', trimmedExclude, limit),
    queryFn: async () => {
      const response = await productsService.getProducts({
        category: trimmedCategory,
        limit: limit + 1,
      });
      return response.items.filter((item) => item._id !== trimmedExclude).slice(0, limit);
    },
    enabled: Boolean(trimmedCategory),
    staleTime: PRODUCTS_DEFAULTS.STALE_TIME_LIST_MS,
    gcTime: PRODUCTS_DEFAULTS.GC_TIME_MS,
  });
}
