import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/services/query/query-keys';

import { EMPTY_CART } from '../constants';
import { addToCart, clearCart, removeCartItem, updateCartItemQuantity } from '../services';
import type { CartItemDto, CartSummary, UpdateCartItemPayload } from '../types';

interface CartMutationContext {
  previous?: CartSummary;
}

function recalculateCart(previous: CartSummary, nextItems: CartItemDto[]): CartSummary {
  if (nextItems.length === 0) {
    return EMPTY_CART;
  }

  const totalQuantity = nextItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalCartPrice = nextItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  let totalPriceAfterDiscount: number | null = null;
  if (
    previous.couponId !== null &&
    previous.totalCartPrice > 0 &&
    previous.totalPriceAfterDiscount !== null &&
    previous.totalPriceAfterDiscount < previous.totalCartPrice
  ) {
    const discountRatio = previous.totalPriceAfterDiscount / previous.totalCartPrice;
    totalPriceAfterDiscount = Math.max(0, Math.round(totalCartPrice * discountRatio * 100) / 100);
  }

  return {
    ...previous,
    items: nextItems,
    totalQuantity,
    totalCartPrice,
    totalPriceAfterDiscount,
    isEmpty: false,
  };
}

export function useAddToCartMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addToCart,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.cart.all });
    },
  });
}

export function useUpdateCartItemQuantityMutation() {
  const queryClient = useQueryClient();

  return useMutation<unknown, unknown, UpdateCartItemPayload, CartMutationContext>({
    mutationFn: updateCartItemQuantity,
    onMutate: async (payload) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.cart.all });
      const previous = queryClient.getQueryData<CartSummary>(queryKeys.cart.all);

      if (previous) {
        const delta = payload.action === 'increase' ? 1 : -1;
        const nextItems = previous.items
          .map((item) =>
            item._id === payload.itemId ? { ...item, quantity: item.quantity + delta } : item,
          )
          .filter((item) => item.quantity > 0);

        queryClient.setQueryData<CartSummary>(
          queryKeys.cart.all,
          recalculateCart(previous, nextItems),
        );
      }

      return { previous };
    },
    onError: (_error, _payload, context) => {
      if (context?.previous !== undefined) {
        queryClient.setQueryData<CartSummary>(queryKeys.cart.all, context.previous);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.cart.all });
    },
  });
}

export function useRemoveCartItemMutation() {
  const queryClient = useQueryClient();

  return useMutation<{ message: string }, unknown, string, CartMutationContext>({
    mutationFn: removeCartItem,
    onMutate: async (itemId) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.cart.all });
      const previous = queryClient.getQueryData<CartSummary>(queryKeys.cart.all);

      if (previous) {
        const nextItems = previous.items.filter((item) => item._id !== itemId);
        queryClient.setQueryData<CartSummary>(
          queryKeys.cart.all,
          recalculateCart(previous, nextItems),
        );
      }

      return { previous };
    },
    onError: (_error, _itemId, context) => {
      if (context?.previous !== undefined) {
        queryClient.setQueryData<CartSummary>(queryKeys.cart.all, context.previous);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.cart.all });
    },
  });
}

export function useClearCartMutation() {
  const queryClient = useQueryClient();

  return useMutation<{ message: string }, unknown, void, CartMutationContext>({
    mutationFn: clearCart,
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: queryKeys.cart.all });
      const previous = queryClient.getQueryData<CartSummary>(queryKeys.cart.all);
      queryClient.setQueryData<CartSummary>(queryKeys.cart.all, EMPTY_CART);
      return { previous };
    },
    onError: (_error, _vars, context) => {
      if (context?.previous !== undefined) {
        queryClient.setQueryData<CartSummary>(queryKeys.cart.all, context.previous);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.cart.all });
    },
  });
}
