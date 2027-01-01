import type { CouponDto } from '@/features/coupons/types';

export type { CouponDto };

export type AdminCouponStatusFilter = 'all' | 'active' | 'expired';

export interface AdminCouponsListParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface AdminCouponsListPage {
  items: CouponDto[];
  page: number;
  limit: number;
  hasNextPage: boolean;
}

export interface CreateAdminCouponInput {
  name: string;
  discount: number;
  expire: string;
}

export interface UpdateAdminCouponInput {
  name?: string;
  discount?: number;
  expire?: string;
}
