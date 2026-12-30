import { useQuery } from '@tanstack/react-query';

import { useAuthSession } from '@/navigation/useAuthSession';
import { queryKeys } from '@/services/query/query-keys';

import { ORDER_DETAIL_STALE_TIME_MS } from '../constants';
import { getOrderById } from '../services';

export interface UseOrderDetailQueryOptions {
  refetchInterval?: number | false;
}

export function useOrderDetailQuery(
  orderId: string | undefined,
  options?: UseOrderDetailQueryOptions,
) {
  const { isAuthenticated } = useAuthSession();
  const resolvedId = orderId?.trim() ?? '';

  const intervalMs = options?.refetchInterval;

  return useQuery({
    queryKey: queryKeys.orders.detail(resolvedId),
    queryFn: () => getOrderById(resolvedId),
    enabled: isAuthenticated && resolvedId.length > 0,
    staleTime: intervalMs ? 0 : ORDER_DETAIL_STALE_TIME_MS,
    refetchInterval: intervalMs
      ? (query) => {
          const current = query.state.data;
          if (current?.isPaid || current?.isCancelled) {
            return false;
          }
          return intervalMs;
        }
      : false,
  });
}
