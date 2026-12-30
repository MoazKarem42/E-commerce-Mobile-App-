import { axiosInstance } from '@/api';
import type { ApiMessageData, ApiSuccessResponse } from '@/types/api';

import type { WishlistProductDto } from '../types';

const WISHLIST_ENDPOINT = '/wishlist';

export async function getWishlist(): Promise<WishlistProductDto[]> {
  const response =
    await axiosInstance.get<ApiSuccessResponse<WishlistProductDto[]>>(WISHLIST_ENDPOINT);
  return Array.isArray(response.data.data) ? response.data.data : [];
}

export async function addToWishlist(productId: string): Promise<ApiMessageData> {
  const response = await axiosInstance.post<ApiSuccessResponse<ApiMessageData>>(
    `${WISHLIST_ENDPOINT}/${encodeURIComponent(productId)}`,
  );
  return response.data.data;
}

export async function removeFromWishlist(productId: string): Promise<ApiMessageData> {
  const response = await axiosInstance.delete<ApiSuccessResponse<ApiMessageData>>(
    `${WISHLIST_ENDPOINT}/${encodeURIComponent(productId)}`,
  );
  return response.data.data;
}

export const wishlistService = {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
};
