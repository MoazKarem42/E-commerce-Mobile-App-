export interface CouponDto {
  _id: string;
  name: string;
  expire: string;
  discount: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface GetCouponsParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface ApplyCouponPayload {
  couponName: string;
}

export type CouponErrorCode = 'INVALID' | 'EXPIRED' | 'CART_EMPTY' | 'NO_COUPON' | 'UNKNOWN';

export interface MappedCouponError {
  message: string;
  code: CouponErrorCode;
}
