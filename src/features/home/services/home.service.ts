import { axiosInstance } from '@/api';
import type { ApiSuccessResponse } from '@/types/api';

import { HOME_ENDPOINTS } from '../constants';
import type { CouponDto, CouponsListParams } from '../types';

export const homeService = {
  // Backend GET /coupons returns ApiSuccessResponse<CouponDto[]> without pagination or expiry filter.
  async getActiveCoupons(params?: CouponsListParams): Promise<CouponDto[]> {
    const response = await axiosInstance.get<ApiSuccessResponse<CouponDto[]>>(
      HOME_ENDPOINTS.COUPONS,
    );
    const now = Date.now();
    const active = response.data.data
      .filter((coupon) => {
        const expireMs = new Date(coupon.expire).getTime();
        return !Number.isNaN(expireMs) && expireMs > now;
      })
      .sort((a, b) => new Date(a.expire).getTime() - new Date(b.expire).getTime());

    if (params?.limit !== undefined && params.limit > 0) {
      return active.slice(0, params.limit);
    }
    return active;
  },
};
