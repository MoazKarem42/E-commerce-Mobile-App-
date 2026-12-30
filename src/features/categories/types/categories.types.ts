import type { PaginationParams } from '@/types/common';

export interface CategoryDto {
  _id: string;
  name: string;
  slug: string;
  image?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubCategoryDto {
  _id: string;
  name: string;
  slug?: string;
  category: string;
  createdAt: string;
  updatedAt: string;
}

export interface CategoriesListParams extends PaginationParams {
  search?: string;
}

export interface SubCategoriesListParams extends PaginationParams {
  search?: string;
  category?: string;
}
