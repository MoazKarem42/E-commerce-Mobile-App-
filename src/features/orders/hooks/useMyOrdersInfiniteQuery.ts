import { useInfiniteQuery } from '@tanstack/react-query';

import { useAuthSession } from '@/navigation/useAuthSession';
import { getNextPageParamFromMeta } from '@/services/query/pagination';
import { queryKeys } from '@/services/query/query-keys';

import { DEFAULT_ORDERS_LIMIT, ORDERS_STALE_TIME_MS } from '../constants';
import { getMyOrders } from '../services';

export function useMyOrdersInfiniteQuery(limit = DEFAULT_ORDERS_LIMIT) {
  const { isAuthenticated } = useAuthSession();

  return useInfiniteQuery({
    queryKey: queryKeys.orders.infinite(limit),
    queryFn: ({ pageParam }) => getMyOrders({ page: pageParam, limit }),
    initialPageParam: 1,
    getNextPageParam: getNextPageParamFromMeta,
    enabled: isAuthenticated,
    staleTime: ORDERS_STALE_TIME_MS,
  });
}
