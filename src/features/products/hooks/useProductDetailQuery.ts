import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/services/query/query-keys';

import { PRODUCTS_DEFAULTS } from '../constants';
import { productsService } from '../services';
import type { ProductDetailDto } from '../types';

export function useProductDetailQuery(productId: string | undefined) {
  const trimmedId = productId?.trim();

  return useQuery<ProductDetailDto>({
    queryKey: queryKeys.products.detail(trimmedId ?? ''),
    queryFn: () => productsService.getProductById(trimmedId ?? ''),
    enabled: Boolean(trimmedId),
    staleTime: PRODUCTS_DEFAULTS.STALE_TIME_DETAIL_MS,
    gcTime: PRODUCTS_DEFAULTS.GC_TIME_MS,
  });
}
