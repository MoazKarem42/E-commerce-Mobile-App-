import { axiosInstance } from '@/api';
import { buildPaginationParams } from '@/services/query/pagination';
import type { ApiSuccessResponse } from '@/types/api';

import { ADMIN_COUPONS_ENDPOINTS } from '../constants';
import type {
  AdminCouponsListPage,
  AdminCouponsListParams,
  CouponDto,
  CreateAdminCouponInput,
  UpdateAdminCouponInput,
} from '../types';

function buildQueryParams(params?: AdminCouponsListParams): Record<string, string | number> {
  const { page, limit } = buildPaginationParams(params);
  const query: Record<string, string | number> = { page, limit };
  const search = params?.search?.trim();
  if (search) {
    query.search = search;
  }
  return query;
}

export const adminCouponsService = {
  // Backend GET /coupons returns { status, data } with no pagination metadata.
  async list(params?: AdminCouponsListParams): Promise<AdminCouponsListPage> {
    const { page, limit } = buildPaginationParams(params);
    const response = await axiosInstance.get<ApiSuccessResponse<CouponDto[]>>(
      ADMIN_COUPONS_ENDPOINTS.LIST,
      { params: buildQueryParams(params) },
    );
    const items = response.data.data;

    return {
      items,
      page,
      limit,
      hasNextPage: items.length >= limit,
    };
  },

  async getById(id: string): Promise<CouponDto> {
    const response = await axiosInstance.get<ApiSuccessResponse<CouponDto>>(
      ADMIN_COUPONS_ENDPOINTS.BY_ID(id),
    );
    return response.data.data;
  },

  async create(input: CreateAdminCouponInput): Promise<CouponDto> {
    const response = await axiosInstance.post<ApiSuccessResponse<CouponDto>>(
      ADMIN_COUPONS_ENDPOINTS.LIST,
      {
        name: input.name.trim().toUpperCase(),
        discount: input.discount,
        expire: input.expire,
      },
    );
    return response.data.data;
  },

  async update(id: string, input: UpdateAdminCouponInput): Promise<CouponDto> {
    const payload: UpdateAdminCouponInput = {};
    if (input.name !== undefined) {
      payload.name = input.name.trim().toUpperCase();
    }
    if (input.discount !== undefined) {
      payload.discount = input.discount;
    }
    if (input.expire !== undefined) {
      payload.expire = input.expire;
    }

    const response = await axiosInstance.patch<ApiSuccessResponse<CouponDto>>(
      ADMIN_COUPONS_ENDPOINTS.BY_ID(id),
      payload,
    );
    return response.data.data;
  },

  async remove(id: string): Promise<void> {
    await axiosInstance.delete(ADMIN_COUPONS_ENDPOINTS.BY_ID(id));
  },
};
