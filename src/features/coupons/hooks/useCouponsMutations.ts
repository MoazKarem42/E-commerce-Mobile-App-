import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/services/query/query-keys';

import { applyCouponToCart, removeCouponFromCart } from '../services';
import type { ApplyCouponPayload } from '../types';

export function useApplyCouponMutation() {
  const queryClient = useQueryClient();

  return useMutation<unknown, unknown, ApplyCouponPayload>({
    mutationFn: applyCouponToCart,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.cart.all });
    },
  });
}

export function useRemoveCouponMutation() {
  const queryClient = useQueryClient();

  return useMutation<{ message: string }, unknown, void>({
    mutationFn: removeCouponFromCart,
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.cart.all });
    },
  });
}
