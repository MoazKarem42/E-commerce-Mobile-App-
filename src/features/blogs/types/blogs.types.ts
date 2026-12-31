import type { PaginationParams } from '@/types/common';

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

export interface BlogsListParams extends PaginationParams {
  search?: string;
  category?: string;
}

export interface BlogCategoryChip {
  key: string;
  label: string;
  value: string | null;
  selected: boolean;
}
