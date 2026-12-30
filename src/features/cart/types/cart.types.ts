export interface CartProductDto {
  _id: string;
  title: string;
  imageCover?: string;
  price: number;
}

export interface CartItemDto {
  _id: string;
  product: CartProductDto;
  quantity: number;
  price: number;
  color?: string;
}

export interface CartSummary {
  id: string | null;
  items: CartItemDto[];
  totalCartPrice: number;
  totalPriceAfterDiscount: number | null;
  couponId: string | null;
  totalQuantity: number;
  isEmpty: boolean;
  updatedAt?: string;
}

export interface AddToCartPayload {
  product: string;
  quantity?: number;
  color?: string;
}

export type UpdateCartItemAction = 'increase' | 'decrease';

export interface UpdateCartItemPayload {
  itemId: string;
  action: UpdateCartItemAction;
}

export interface MappedCartError {
  message: string;
  isStockError: boolean;
  isColorError: boolean;
  isNotFound: boolean;
}
