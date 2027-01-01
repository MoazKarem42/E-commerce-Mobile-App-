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

export interface CouponsPage {
  items: CouponDto[];
  page: number;
  limit: number;
  hasNextPage: boolean;
}

export interface ApplyCouponPayload {
  couponName: string;
}

export type CouponErrorCode = 'INVALID' | 'EXPIRED' | 'CART_EMPTY' | 'NO_COUPON' | 'UNKNOWN';

export interface MappedCouponError {
  message: string;
  code: CouponErrorCode;
}
