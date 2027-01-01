import type { PickedAdminImage } from '@/features/admin/shared';
import type { BlogAuthorDto, BlogCategoryChip, BlogDto } from '@/features/blogs';
import type { PaginationParams } from '@/types/common';

export type { BlogAuthorDto, BlogCategoryChip, BlogDto };

export interface AdminBlogsListParams extends PaginationParams {
  search?: string;
  category?: string;
}

export interface CreateAdminBlogInput {
  title: string;
  description: string;
  category?: string;
  image?: PickedAdminImage | null;
}

export interface UpdateAdminBlogInput {
  title?: string;
  description?: string;
  category?: string;
  image?: PickedAdminImage | null;
}
