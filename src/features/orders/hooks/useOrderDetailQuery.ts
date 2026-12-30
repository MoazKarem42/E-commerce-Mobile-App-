import { useQuery } from '@tanstack/react-query';

import { useAuthSession } from '@/navigation/useAuthSession';
import { queryKeys } from '@/services/query/query-keys';

import { ORDER_DETAIL_STALE_TIME_MS } from '../constants';
import { getOrderById } from '../services';

export function useOrderDetailQuery(orderId: string | undefined) {
  const { isAuthenticated } = useAuthSession();
  const resolvedId = orderId?.trim() ?? '';

  return useQuery({
    queryKey: queryKeys.orders.detail(resolvedId),
    queryFn: () => getOrderById(resolvedId),
    enabled: isAuthenticated && resolvedId.length > 0,
    staleTime: ORDER_DETAIL_STALE_TIME_MS,
  });
}
