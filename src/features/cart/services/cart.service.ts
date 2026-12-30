import { axiosInstance } from '@/api';
import type { ApiMessageData, ApiSuccessResponse } from '@/types/api';

import { CART_ENDPOINTS, EMPTY_CART } from '../constants';
import type {
  AddToCartPayload,
  CartItemDto,
  CartProductDto,
  CartSummary,
  UpdateCartItemPayload,
} from '../types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function parseCartProduct(raw: unknown): CartProductDto | null {
  if (!isRecord(raw)) {
    return null;
  }
  const { _id, title, imageCover, price } = raw;
  if (typeof _id !== 'string' || _id.length === 0) {
    return null;
  }
  if (typeof title !== 'string' || title.length === 0) {
    return null;
  }

  return {
    _id,
    title,
    imageCover: typeof imageCover === 'string' && imageCover.length > 0 ? imageCover : undefined,
    price: isFiniteNumber(price) ? price : 0,
  };
}

function parseCartItem(raw: unknown): CartItemDto | null {
  if (!isRecord(raw)) {
    return null;
  }
  const { _id, product, quantity, price, color } = raw;
  if (typeof _id !== 'string' || _id.length === 0) {
    return null;
  }
  const parsedProduct = parseCartProduct(product);
  if (!parsedProduct) {
    return null;
  }
  if (!isFiniteNumber(quantity) || quantity <= 0) {
    return null;
  }

  const effectivePrice = isFiniteNumber(price) ? price : parsedProduct.price;
  const itemColor = typeof color === 'string' && color.trim().length > 0 ? color.trim() : undefined;

  return {
    _id,
    product: parsedProduct,
    quantity: Math.floor(quantity),
    price: effectivePrice,
    color: itemColor,
  };
}

function extractCouponId(raw: unknown): string | null {
  if (typeof raw === 'string' && raw.trim().length > 0) {
    return raw.trim();
  }
  if (isRecord(raw) && typeof raw._id === 'string' && raw._id.trim().length > 0) {
    return raw._id.trim();
  }
  return null;
}

function normalizeCartResponse(raw: unknown): CartSummary {
  if (!isRecord(raw)) {
    return EMPTY_CART;
  }

  const rawProducts = Array.isArray(raw.products) ? raw.products : [];
  const items = rawProducts
    .map((entry) => parseCartItem(entry))
    .filter((entry): entry is CartItemDto => entry !== null);

  if (items.length === 0) {
    return EMPTY_CART;
  }

  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const computedSubtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalCartPrice = isFiniteNumber(raw.totalCartPrice) ? raw.totalCartPrice : computedSubtotal;
  const couponId = extractCouponId(raw.coupon);

  const totalPriceAfterDiscount =
    couponId !== null &&
    isFiniteNumber(raw.totalPriceAfterDiscount) &&
    raw.totalPriceAfterDiscount >= 0
      ? raw.totalPriceAfterDiscount
      : null;

  return {
    id: typeof raw._id === 'string' && raw._id.length > 0 ? raw._id : null,
    items,
    totalCartPrice,
    totalPriceAfterDiscount,
    couponId,
    totalQuantity,
    isEmpty: false,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : undefined,
  };
}

export async function getCart(): Promise<CartSummary> {
  const response = await axiosInstance.get<ApiSuccessResponse<unknown>>(CART_ENDPOINTS.BASE);
  return normalizeCartResponse(response.data.data);
}

// Returns unpopulated product IDs; callers must invalidate queryKeys.cart.all instead of writing cache directly.
export async function addToCart(payload: AddToCartPayload): Promise<unknown> {
  const body: AddToCartPayload = {
    product: payload.product,
    quantity: payload.quantity ?? 1,
    ...(payload.color ? { color: payload.color } : {}),
  };
  const response = await axiosInstance.post<ApiSuccessResponse<unknown>>(CART_ENDPOINTS.BASE, body);
  return response.data.data;
}

export async function updateCartItemQuantity(payload: UpdateCartItemPayload): Promise<unknown> {
  const response = await axiosInstance.patch<ApiSuccessResponse<unknown>>(
    CART_ENDPOINTS.ITEM(payload.itemId),
    { action: payload.action },
  );
  return response.data.data;
}

export async function removeCartItem(itemId: string): Promise<ApiMessageData> {
  const response = await axiosInstance.delete<ApiSuccessResponse<ApiMessageData>>(
    CART_ENDPOINTS.ITEM(itemId),
  );
  return response.data.data;
}

export async function clearCart(): Promise<ApiMessageData> {
  const response = await axiosInstance.delete<ApiSuccessResponse<ApiMessageData>>(
    CART_ENDPOINTS.BASE,
  );
  return response.data.data;
}
