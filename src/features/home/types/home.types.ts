import type { PaginationParams } from '@/types/common';

export interface CouponDto {
  _id: string;
  name: string;
  expire: string;
  discount: number;
  createdAt: string;
  updatedAt: string;
}

export interface BlogAuthorDto {
  _id: string;
  name: string;
  email: string;
  profileImg: string;
}

export interface BlogDto {
  _id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  image?: string;
  author: BlogAuthorDto;
  createdAt: string;
  updatedAt: string;
}

export interface CouponsListParams {
  limit?: number;
}

export interface BlogsListParams extends PaginationParams {
  search?: string;
  category?: string;
}
