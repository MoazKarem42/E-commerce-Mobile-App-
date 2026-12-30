import { skipToken, useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

import { useAuthSession } from '@/navigation/useAuthSession';
import { queryKeys } from '@/services/query/query-keys';

import { getWishlist } from '../services';
import type { WishlistProductDto, WishlistProfileCache } from '../types';

export const WISHLIST_STALE_TIME_MS = 2 * 60_000;

const EMPTY_WISHLIST_IDS: ReadonlySet<string> = new Set<string>();

export interface UseWishlistQueryOptions {
  enabled?: boolean;
}

export function useWishlistQuery(options: UseWishlistQueryOptions = {}) {
  const { isAuthenticated } = useAuthSession();

  return useQuery<WishlistProductDto[]>({
    queryKey: queryKeys.wishlist.all,
    queryFn: getWishlist,
    enabled: isAuthenticated && (options.enabled ?? true),
    staleTime: WISHLIST_STALE_TIME_MS,
  });
}

export function useWishlistIds(): ReadonlySet<string> {
  const { isAuthenticated } = useAuthSession();
  const wishlistQuery = useWishlistQuery();
  const profileQuery = useQuery<WishlistProfileCache>({
    queryKey: queryKeys.profile.all,
    queryFn: skipToken,
    enabled: false,
  });

  const wishlistItems = wishlistQuery.data;
  const profileWishList = profileQuery.data?.wishList;

  return useMemo<ReadonlySet<string>>(() => {
    if (!isAuthenticated) {
      return EMPTY_WISHLIST_IDS;
    }
    if (wishlistItems !== undefined) {
      return new Set(wishlistItems.map((item) => item._id));
    }
    if (profileWishList && profileWishList.length > 0) {
      return new Set(profileWishList);
    }
    return EMPTY_WISHLIST_IDS;
  }, [isAuthenticated, profileWishList, wishlistItems]);
}
