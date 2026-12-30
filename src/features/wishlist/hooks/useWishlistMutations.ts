import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/services/query/query-keys';
import type { ApiMessageData } from '@/types/api';

import {
  addToWishlist,
  isAlreadyInWishlistError,
  isNotFoundInWishlistError,
  removeFromWishlist,
} from '../services';
import type { ToggleWishlistPayload, WishlistProductDto, WishlistProfileCache } from '../types';

interface WishlistMutationContext {
  previousWishlist: WishlistProductDto[] | undefined;
  previousProfile: WishlistProfileCache | undefined;
}

function updateProfileWishList(
  previous: WishlistProfileCache | undefined,
  productId: string,
  shouldInclude: boolean,
): WishlistProfileCache | undefined {
  if (!previous) {
    return previous;
  }
  const current = Array.isArray(previous.wishList) ? previous.wishList : [];
  const next = shouldInclude
    ? current.includes(productId)
      ? current
      : [...current, productId]
    : current.filter((id) => id !== productId);
  return { ...previous, wishList: next };
}

function updateWishlistItems(
  previous: WishlistProductDto[] | undefined,
  productId: string,
  shouldInclude: boolean,
  productSnapshot?: WishlistProductDto,
): WishlistProductDto[] | undefined {
  if (!shouldInclude) {
    return previous ? previous.filter((item) => item._id !== productId) : previous;
  }
  if (!productSnapshot) {
    return previous;
  }
  if (!previous) {
    return [productSnapshot];
  }
  if (previous.some((item) => item._id === productId)) {
    return previous;
  }
  return [...previous, productSnapshot];
}

export function useToggleWishlistMutation() {
  const queryClient = useQueryClient();

  return useMutation<ApiMessageData, Error, ToggleWishlistPayload, WishlistMutationContext>({
    mutationFn: ({ productId, isCurrentlyWishlisted }) =>
      isCurrentlyWishlisted ? removeFromWishlist(productId) : addToWishlist(productId),
    onMutate: async ({ productId, isCurrentlyWishlisted, productSnapshot }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.wishlist.all });

      const previousWishlist = queryClient.getQueryData<WishlistProductDto[]>(
        queryKeys.wishlist.all,
      );
      const previousProfile = queryClient.getQueryData<WishlistProfileCache>(queryKeys.profile.all);
      const shouldInclude = !isCurrentlyWishlisted;

      queryClient.setQueryData<WishlistProductDto[] | undefined>(queryKeys.wishlist.all, (old) =>
        updateWishlistItems(old, productId, shouldInclude, productSnapshot),
      );
      queryClient.setQueryData<WishlistProfileCache | undefined>(queryKeys.profile.all, (old) =>
        updateProfileWishList(old, productId, shouldInclude),
      );

      return { previousWishlist, previousProfile };
    },
    onError: (error, variables, context) => {
      const shouldSelfHeal = variables.isCurrentlyWishlisted
        ? isNotFoundInWishlistError(error)
        : isAlreadyInWishlistError(error);

      if (shouldSelfHeal) {
        return;
      }

      if (context) {
        queryClient.setQueryData(queryKeys.wishlist.all, context.previousWishlist);
        queryClient.setQueryData(queryKeys.profile.all, context.previousProfile);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.wishlist.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.profile.all });
    },
  });
}

export function useRemoveWishlistMutation() {
  const queryClient = useQueryClient();

  return useMutation<ApiMessageData, Error, string, WishlistMutationContext>({
    mutationFn: (productId) => removeFromWishlist(productId),
    onMutate: async (productId) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.wishlist.all });

      const previousWishlist = queryClient.getQueryData<WishlistProductDto[]>(
        queryKeys.wishlist.all,
      );
      const previousProfile = queryClient.getQueryData<WishlistProfileCache>(queryKeys.profile.all);

      queryClient.setQueryData<WishlistProductDto[] | undefined>(queryKeys.wishlist.all, (old) =>
        updateWishlistItems(old, productId, false),
      );
      queryClient.setQueryData<WishlistProfileCache | undefined>(queryKeys.profile.all, (old) =>
        updateProfileWishList(old, productId, false),
      );

      return { previousWishlist, previousProfile };
    },
    onError: (error, _productId, context) => {
      if (isNotFoundInWishlistError(error)) {
        return;
      }

      if (context) {
        queryClient.setQueryData(queryKeys.wishlist.all, context.previousWishlist);
        queryClient.setQueryData(queryKeys.profile.all, context.previousProfile);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.wishlist.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.profile.all });
    },
  });
}
