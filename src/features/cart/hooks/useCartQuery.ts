import { useQuery } from '@tanstack/react-query';

import { useAuthSession } from '@/navigation/useAuthSession';
import { queryKeys } from '@/services/query/query-keys';

import { CART_STALE_TIME_MS } from '../constants';
import { getCart } from '../services';

export interface UseCartQueryOptions {
  enabled?: boolean;
}

export function useCartQuery(options?: UseCartQueryOptions) {
  const { isAuthenticated } = useAuthSession();

  return useQuery({
    queryKey: queryKeys.cart.all,
    queryFn: getCart,
    enabled: isAuthenticated && (options?.enabled ?? true),
    staleTime: CART_STALE_TIME_MS,
  });
}

export function useCartItemCount(): number {
  const { data } = useCartQuery();
  return data?.totalQuantity ?? 0;
}
