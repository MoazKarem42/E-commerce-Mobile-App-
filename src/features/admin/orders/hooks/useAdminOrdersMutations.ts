import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/services/query/query-keys';

import { adminOrdersService } from '../services';
import type { OrderDto } from '../types';

export function useMarkOrderDeliveredMutation() {
  const queryClient = useQueryClient();

  return useMutation<OrderDto, unknown, string>({
    mutationFn: (orderId) => adminOrdersService.markDelivered(orderId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.orders.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.recentOrdersAll() }),
      ]);
    },
  });
}

export function useCancelAdminOrderMutation() {
  const queryClient = useQueryClient();

  return useMutation<void, unknown, string>({
    mutationFn: (orderId) => adminOrdersService.cancel(orderId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.orders.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.recentOrdersAll() }),
        queryClient.invalidateQueries({ queryKey: queryKeys.products.all }),
      ]);
    },
  });
}
