import { useMutation, useQueryClient } from '@tanstack/react-query';

import { EMPTY_CART } from '@/features/cart';
import { queryKeys } from '@/services/query/query-keys';

import { cancelOrder, createOrder, initPaymobPayment } from '../services';

export function useCreateOrderMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createOrder,
    onSuccess: (order) => {
      queryClient.setQueryData(queryKeys.cart.all, EMPTY_CART);
      void queryClient.invalidateQueries({ queryKey: queryKeys.cart.all });
      queryClient.setQueryData(queryKeys.orders.detail(order._id), order);
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
    },
  });
}

export function useInitPaymobPaymentMutation() {
  return useMutation({
    mutationFn: initPaymobPayment,
  });
}

export function useCancelOrderMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cancelOrder,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
    },
  });
}
