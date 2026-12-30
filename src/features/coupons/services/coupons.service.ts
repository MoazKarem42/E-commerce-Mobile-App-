import { axiosInstance } from '@/api';
import type { ApiMessageData, ApiSuccessResponse } from '@/types/api';

import { COUPONS_DEFAULT_LIMIT, COUPONS_ENDPOINTS, isCouponExpired } from '../constants';
import type { ApplyCouponPayload, CouponDto, GetCouponsParams } from '../types';

export async function getCoupons(params?: GetCouponsParams): Promise<CouponDto[]> {
  const response = await axiosInstance.get<ApiSuccessResponse<CouponDto[]>>(
    COUPONS_ENDPOINTS.COUPONS,
    { params: { limit: COUPONS_DEFAULT_LIMIT, ...params } },
  );
  return response.data.data;
}

// Backend returns all coupons without filtering out expired entries.
export async function getActiveCoupons(params?: GetCouponsParams): Promise<CouponDto[]> {
  const coupons = await getCoupons(params);
  return coupons
    .filter((coupon) => !isCouponExpired(coupon.expire))
    .sort((a, b) => new Date(a.expire).getTime() - new Date(b.expire).getTime());
}

export async function getCouponById(couponId: string): Promise<CouponDto> {
  const response = await axiosInstance.get<ApiSuccessResponse<CouponDto>>(
    COUPONS_ENDPOINTS.COUPON_BY_ID(couponId),
  );
  return response.data.data;
}

export async function applyCouponToCart(payload: ApplyCouponPayload): Promise<unknown> {
  const response = await axiosInstance.post<ApiSuccessResponse<unknown>>(
    COUPONS_ENDPOINTS.CART_COUPON,
    { couponName: payload.couponName.trim().toUpperCase() },
  );
  return response.data.data;
}

export async function removeCouponFromCart(): Promise<{ message: string }> {
  const response = await axiosInstance.delete<ApiSuccessResponse<ApiMessageData>>(
    COUPONS_ENDPOINTS.CART_COUPON,
  );
  return response.data.data;
}
