import { axiosInstance } from '@/api';
import { toPaginatedResponse } from '@/services/query/pagination';
import type { ApiPaginatedResponse, ApiSuccessResponse } from '@/types/api';
import type { PaginatedResponse } from '@/types/common';

import { HOME_ENDPOINTS } from '../constants';
import type { BlogDto, BlogsListParams, CouponDto, CouponsListParams } from '../types';

function cleanBlogParams(params?: BlogsListParams): BlogsListParams | undefined {
  if (!params) {
    return undefined;
  }

  const cleaned: BlogsListParams = {};
  if (params.page !== undefined) {
    cleaned.page = params.page;
  }
  if (params.limit !== undefined) {
    cleaned.limit = params.limit;
  }
  const trimmedSearch = params.search?.trim();
  if (trimmedSearch) {
    cleaned.search = trimmedSearch;
  }
  const trimmedCategory = params.category?.trim();
  if (trimmedCategory) {
    cleaned.category = trimmedCategory;
  }
  return cleaned;
}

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

  async getBlogs(params?: BlogsListParams): Promise<PaginatedResponse<BlogDto>> {
    const response = await axiosInstance.get<ApiPaginatedResponse<BlogDto>>(HOME_ENDPOINTS.BLOGS, {
      params: cleanBlogParams(params),
    });
    return toPaginatedResponse(response.data);
  },
};
