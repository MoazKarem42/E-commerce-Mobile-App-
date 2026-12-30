export interface WishlistProductDto {
  _id: string;
  title: string;
  imageCover?: string;
  price: number;
  priceAfterDiscount?: number;
}

export interface ToggleWishlistPayload {
  productId: string;
  isCurrentlyWishlisted: boolean;
  productSnapshot?: WishlistProductDto;
}

export interface MappedWishlistError {
  message: string;
  isAlreadyInWishlist: boolean;
  isNotFound: boolean;
}

export interface WishlistItemPricing {
  price: number;
  originalPrice?: number;
  discountPercent?: number;
}

export interface WishlistProfileCache {
  name?: string;
  wishList?: string[];
}
