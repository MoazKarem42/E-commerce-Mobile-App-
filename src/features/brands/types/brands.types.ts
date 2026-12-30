import type { PaginationParams } from '@/types/common';

export interface BrandDto {
  _id: string;
  name: string;
  slug: string;
  image?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BrandsListParams extends PaginationParams {
  search?: string;
}
