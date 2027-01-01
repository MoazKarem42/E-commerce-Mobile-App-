import { axiosInstance } from '@/api';
import {
  ADMIN_UPLOAD_TIMEOUT_MS,
  appendImageToFormData,
  appendStringArrayToFormData,
} from '@/features/admin/shared';
import {
  normalizeProductListParams,
  type ProductDetailDto,
  type ProductListItemDto,
} from '@/features/products';
import { toPaginatedResponse } from '@/services/query/pagination';
import type { ApiPaginatedResponse, ApiSuccessResponse } from '@/types/api';
import type { PaginatedResponse } from '@/types/common';

import { ADMIN_PRODUCTS_DEFAULTS, ADMIN_PRODUCTS_ENDPOINTS } from '../constants';
import type {
  AdminCreateProductPayload,
  AdminProductsListParams,
  AdminUpdateProductPayload,
} from '../types';

async function buildCreateFormData(payload: AdminCreateProductPayload): Promise<FormData> {
  const formData = new FormData();

  formData.append('title', payload.title.trim());
  formData.append('quantity', String(payload.quantity));
  formData.append('price', String(payload.price));
  formData.append('category', payload.category);
  formData.append('subCategory', payload.subCategory);
  formData.append('brand', payload.brand);

  if (payload.description !== undefined) {
    formData.append('description', payload.description.trim());
  }

  if (
    payload.priceAfterDiscount !== undefined &&
    Number.isFinite(payload.priceAfterDiscount) &&
    payload.priceAfterDiscount >= ADMIN_PRODUCTS_DEFAULTS.MIN_PRICE
  ) {
    formData.append('priceAfterDiscount', String(payload.priceAfterDiscount));
  }

  if (payload.availableColors.length > 0) {
    appendStringArrayToFormData(formData, 'availableColors', payload.availableColors);
  }

  if (payload.imageCover) {
    await appendImageToFormData(formData, 'imageCover', payload.imageCover);
  }

  if (payload.images && payload.images.length > 0) {
    for (const file of payload.images.slice(0, ADMIN_PRODUCTS_DEFAULTS.MAX_GALLERY_IMAGES)) {
      await appendImageToFormData(formData, 'images', file);
    }
  }

  return formData;
}

async function buildUpdateFormData(payload: AdminUpdateProductPayload): Promise<FormData> {
  const formData = new FormData();

  if (payload.title !== undefined) {
    formData.append('title', payload.title.trim());
  }

  if (payload.description !== undefined) {
    formData.append('description', payload.description.trim());
  }

  if (payload.quantity !== undefined) {
    formData.append('quantity', String(payload.quantity));
  }

  if (payload.price !== undefined) {
    formData.append('price', String(payload.price));
  }

  if (
    payload.priceAfterDiscount !== undefined &&
    Number.isFinite(payload.priceAfterDiscount) &&
    payload.priceAfterDiscount >= ADMIN_PRODUCTS_DEFAULTS.MIN_PRICE
  ) {
    formData.append('priceAfterDiscount', String(payload.priceAfterDiscount));
  }

  if (payload.category !== undefined) {
    formData.append('category', payload.category);
  }

  if (payload.subCategory !== undefined) {
    formData.append('subCategory', payload.subCategory);
  }

  if (payload.brand !== undefined) {
    formData.append('brand', payload.brand);
  }

  if (payload.availableColors && payload.availableColors.length > 0) {
    appendStringArrayToFormData(formData, 'availableColors', payload.availableColors);
  }

  if (payload.imageCover) {
    await appendImageToFormData(formData, 'imageCover', payload.imageCover);
  }

  // Backend replaces the entire gallery when new images are uploaded.
  if (payload.images && payload.images.length > 0) {
    for (const file of payload.images.slice(0, ADMIN_PRODUCTS_DEFAULTS.MAX_GALLERY_IMAGES)) {
      await appendImageToFormData(formData, 'images', file);
    }
  }

  return formData;
}

export const adminProductsService = {
  async list(params?: AdminProductsListParams): Promise<PaginatedResponse<ProductListItemDto>> {
    const queryParams = normalizeProductListParams({
      ...params,
      limit: params?.limit ?? ADMIN_PRODUCTS_DEFAULTS.PAGE_LIMIT,
    });
    const response = await axiosInstance.get<ApiPaginatedResponse<ProductListItemDto>>(
      ADMIN_PRODUCTS_ENDPOINTS.LIST,
      { params: queryParams },
    );
    return toPaginatedResponse(response.data);
  },

  async getById(id: string): Promise<ProductDetailDto> {
    const response = await axiosInstance.get<ApiSuccessResponse<ProductDetailDto>>(
      ADMIN_PRODUCTS_ENDPOINTS.BY_ID(id),
    );
    return response.data.data;
  },

  async create(payload: AdminCreateProductPayload): Promise<ProductDetailDto> {
    const formData = await buildCreateFormData(payload);
    const response = await axiosInstance.post<ApiSuccessResponse<ProductDetailDto>>(
      ADMIN_PRODUCTS_ENDPOINTS.LIST,
      formData,
      { timeout: ADMIN_UPLOAD_TIMEOUT_MS },
    );
    return response.data.data;
  },

  async update(id: string, payload: AdminUpdateProductPayload): Promise<ProductDetailDto> {
    const formData = await buildUpdateFormData(payload);
    const response = await axiosInstance.patch<ApiSuccessResponse<ProductDetailDto>>(
      ADMIN_PRODUCTS_ENDPOINTS.BY_ID(id),
      formData,
      { timeout: ADMIN_UPLOAD_TIMEOUT_MS },
    );
    return response.data.data;
  },

  async remove(id: string): Promise<void> {
    await axiosInstance.delete(ADMIN_PRODUCTS_ENDPOINTS.BY_ID(id));
  },
};
