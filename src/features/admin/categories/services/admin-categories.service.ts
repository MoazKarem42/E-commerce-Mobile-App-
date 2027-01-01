import { axiosInstance } from '@/api';
import { DEFAULT_PAGE_LIMIT } from '@/constants/pagination';
import { ADMIN_UPLOAD_TIMEOUT_MS, appendImageToFormData } from '@/features/admin/shared';
import { buildPaginationParams, toPaginatedResponse } from '@/services/query/pagination';
import type { ApiPaginatedResponse, ApiSuccessResponse } from '@/types/api';
import type { PaginatedResponse } from '@/types/common';

import { ADMIN_CATEGORIES_ENDPOINTS } from '../constants';
import type {
  AdminSubCategoryDto,
  CategoriesListParams,
  CategoryDto,
  CreateCategoryPayload,
  CreateSubCategoryPayload,
  SubCategoriesListParams,
  UpdateCategoryPayload,
  UpdateSubCategoryPayload,
} from '../types';

function buildListQueryParams(
  params?: CategoriesListParams | SubCategoriesListParams,
): Record<string, string | number> {
  const { page, limit } = buildPaginationParams({
    page: params?.page,
    limit: params?.limit ?? DEFAULT_PAGE_LIMIT,
  });
  const query: Record<string, string | number> = { page, limit };
  const search = params?.search?.trim();
  if (search) {
    query.search = search;
  }
  if (params && 'category' in params) {
    const category = params.category?.trim();
    if (category) {
      query.category = category;
    }
  }
  return query;
}

async function buildCategoryFormData(
  payload: CreateCategoryPayload | UpdateCategoryPayload,
): Promise<FormData> {
  const formData = new FormData();
  if (payload.name !== undefined) {
    formData.append('name', payload.name.trim());
  }
  if (payload.image) {
    await appendImageToFormData(formData, 'image', payload.image);
  }
  return formData;
}

export const adminCategoriesService = {
  async listCategories(params?: CategoriesListParams): Promise<PaginatedResponse<CategoryDto>> {
    const response = await axiosInstance.get<ApiPaginatedResponse<CategoryDto>>(
      ADMIN_CATEGORIES_ENDPOINTS.CATEGORIES,
      { params: buildListQueryParams(params) },
    );
    return toPaginatedResponse(response.data);
  },

  async getCategoryById(id: string): Promise<CategoryDto> {
    const response = await axiosInstance.get<ApiSuccessResponse<CategoryDto>>(
      ADMIN_CATEGORIES_ENDPOINTS.CATEGORY_BY_ID(id),
    );
    return response.data.data;
  },

  async createCategory(payload: CreateCategoryPayload): Promise<CategoryDto> {
    const formData = await buildCategoryFormData(payload);
    const response = await axiosInstance.post<ApiSuccessResponse<CategoryDto>>(
      ADMIN_CATEGORIES_ENDPOINTS.CATEGORIES,
      formData,
      { timeout: ADMIN_UPLOAD_TIMEOUT_MS },
    );
    return response.data.data;
  },

  async updateCategory(id: string, payload: UpdateCategoryPayload): Promise<CategoryDto> {
    const formData = await buildCategoryFormData(payload);
    const response = await axiosInstance.patch<ApiSuccessResponse<CategoryDto>>(
      ADMIN_CATEGORIES_ENDPOINTS.CATEGORY_BY_ID(id),
      formData,
      { timeout: ADMIN_UPLOAD_TIMEOUT_MS },
    );
    return response.data.data;
  },

  async deleteCategory(id: string): Promise<void> {
    await axiosInstance.delete(ADMIN_CATEGORIES_ENDPOINTS.CATEGORY_BY_ID(id));
  },

  async listSubCategories(
    params?: SubCategoriesListParams,
  ): Promise<PaginatedResponse<AdminSubCategoryDto>> {
    const response = await axiosInstance.get<ApiPaginatedResponse<AdminSubCategoryDto>>(
      ADMIN_CATEGORIES_ENDPOINTS.SUB_CATEGORIES,
      { params: buildListQueryParams(params) },
    );
    return toPaginatedResponse(response.data);
  },

  async getSubCategoryById(id: string): Promise<AdminSubCategoryDto> {
    const response = await axiosInstance.get<ApiSuccessResponse<AdminSubCategoryDto>>(
      ADMIN_CATEGORIES_ENDPOINTS.SUB_CATEGORY_BY_ID(id),
    );
    return response.data.data;
  },

  async createSubCategory(payload: CreateSubCategoryPayload): Promise<AdminSubCategoryDto> {
    const response = await axiosInstance.post<ApiSuccessResponse<AdminSubCategoryDto>>(
      ADMIN_CATEGORIES_ENDPOINTS.SUB_CATEGORIES,
      {
        name: payload.name.trim(),
        category: payload.category.trim(),
      },
    );
    return response.data.data;
  },

  async updateSubCategory(
    id: string,
    payload: UpdateSubCategoryPayload,
  ): Promise<AdminSubCategoryDto> {
    const body: UpdateSubCategoryPayload = {};
    if (payload.name !== undefined) {
      body.name = payload.name.trim();
    }
    if (payload.category !== undefined) {
      body.category = payload.category.trim();
    }
    const response = await axiosInstance.patch<ApiSuccessResponse<AdminSubCategoryDto>>(
      ADMIN_CATEGORIES_ENDPOINTS.SUB_CATEGORY_BY_ID(id),
      body,
    );
    return response.data.data;
  },

  async deleteSubCategory(id: string): Promise<void> {
    await axiosInstance.delete(ADMIN_CATEGORIES_ENDPOINTS.SUB_CATEGORY_BY_ID(id));
  },
};
