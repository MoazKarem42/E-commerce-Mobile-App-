import { axiosInstance } from '@/api';
import { toPaginatedResponse } from '@/services/query/pagination';
import type { ApiPaginatedResponse, ApiSuccessResponse } from '@/types/api';
import type { PaginatedResponse } from '@/types/common';

import { CATEGORIES_ENDPOINTS } from '../constants';
import type {
  CategoriesListParams,
  CategoryDto,
  SubCategoriesListParams,
  SubCategoryDto,
} from '../types';

function buildListParams(
  params?: CategoriesListParams | SubCategoriesListParams,
): Record<string, string | number> {
  const query: Record<string, string | number> = {};
  if (params?.page !== undefined) {
    query.page = params.page;
  }
  if (params?.limit !== undefined) {
    query.limit = params.limit;
  }
  const search = params?.search?.trim();
  if (search) {
    query.search = search;
  }
  if (params && 'category' in params && params.category?.trim()) {
    query.category = params.category.trim();
  }
  return query;
}

export const categoriesService = {
  async getCategories(params?: CategoriesListParams): Promise<PaginatedResponse<CategoryDto>> {
    const response = await axiosInstance.get<ApiPaginatedResponse<CategoryDto>>(
      CATEGORIES_ENDPOINTS.LIST,
      { params: buildListParams(params) },
    );
    return toPaginatedResponse(response.data);
  },

  async getCategoryById(id: string): Promise<CategoryDto> {
    const response = await axiosInstance.get<ApiSuccessResponse<CategoryDto>>(
      CATEGORIES_ENDPOINTS.BY_ID(id),
    );
    return response.data.data;
  },

  async getSubCategories(
    params?: SubCategoriesListParams,
  ): Promise<PaginatedResponse<SubCategoryDto>> {
    const response = await axiosInstance.get<ApiPaginatedResponse<SubCategoryDto>>(
      CATEGORIES_ENDPOINTS.SUB_CATEGORIES,
      { params: buildListParams(params) },
    );
    return toPaginatedResponse(response.data);
  },
};
