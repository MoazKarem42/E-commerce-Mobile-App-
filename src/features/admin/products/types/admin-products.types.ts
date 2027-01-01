import type { PickedAdminImage } from '@/features/admin/shared';
import type { ProductListParams } from '@/features/products';

export type AdminProductsListParams = ProductListParams;

export interface AdminProductsFilterState {
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
}

export interface AdminCreateProductPayload {
  title: string;
  description?: string;
  price: number;
  priceAfterDiscount?: number;
  quantity: number;
  category: string;
  subCategory: string;
  brand: string;
  availableColors: string[];
  imageCover?: PickedAdminImage;
  images?: PickedAdminImage[];
}

export interface AdminUpdateProductPayload {
  title?: string;
  description?: string;
  price?: number;
  priceAfterDiscount?: number;
  quantity?: number;
  category?: string;
  subCategory?: string;
  brand?: string;
  availableColors?: string[];
  imageCover?: PickedAdminImage;
  images?: PickedAdminImage[];
}
