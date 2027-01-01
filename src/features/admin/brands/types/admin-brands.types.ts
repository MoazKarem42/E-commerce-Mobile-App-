import type { PickedAdminImage } from '@/features/admin/shared';
import type { BrandDto, BrandsListParams } from '@/features/brands/types';

export type { BrandDto };

export type AdminBrandsListParams = BrandsListParams;

export interface CreateAdminBrandInput {
  name: string;
  image?: PickedAdminImage | null;
}

export interface UpdateAdminBrandInput {
  name?: string;
  image?: PickedAdminImage | null;
}
