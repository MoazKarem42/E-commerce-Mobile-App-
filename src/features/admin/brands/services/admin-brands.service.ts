import { axiosInstance } from '@/api';
import { ADMIN_UPLOAD_TIMEOUT_MS, appendImageToFormData } from '@/features/admin/shared';
import { buildPaginationParams, toPaginatedResponse } from '@/services/query/pagination';
import type { ApiPaginatedResponse, ApiSuccessResponse } from '@/types/api';
import type { PaginatedResponse } from '@/types/common';

import { ADMIN_BRANDS_ENDPOINTS } from '../constants';
import type {
  AdminBrandsListParams,
  BrandDto,
  CreateAdminBrandInput,
  UpdateAdminBrandInput,
} from '../types';

function buildQueryParams(params?: AdminBrandsListParams): Record<string, string | number> {
  const { page, limit } = buildPaginationParams(params);
  const query: Record<string, string | number> = { page, limit };
  const search = params?.search?.trim();
  if (search) {
    query.search = search;
  }
  return query;
}

export const adminBrandsService = {
  async list(params?: AdminBrandsListParams): Promise<PaginatedResponse<BrandDto>> {
    const response = await axiosInstance.get<ApiPaginatedResponse<BrandDto>>(
      ADMIN_BRANDS_ENDPOINTS.LIST,
      { params: buildQueryParams(params) },
    );
    return toPaginatedResponse(response.data);
  },

  async getById(id: string): Promise<BrandDto> {
    const response = await axiosInstance.get<ApiSuccessResponse<BrandDto>>(
      ADMIN_BRANDS_ENDPOINTS.BY_ID(id),
    );
    return response.data.data;
  },

  async create(input: CreateAdminBrandInput): Promise<BrandDto> {
    const formData = new FormData();
    formData.append('name', input.name.trim());
    if (input.image) {
      await appendImageToFormData(formData, 'image', input.image);
    }

    const response = await axiosInstance.post<ApiSuccessResponse<BrandDto>>(
      ADMIN_BRANDS_ENDPOINTS.LIST,
      formData,
      { timeout: ADMIN_UPLOAD_TIMEOUT_MS },
    );
    return response.data.data;
  },

  async update(id: string, input: UpdateAdminBrandInput): Promise<BrandDto> {
    const formData = new FormData();
    if (input.name !== undefined) {
      formData.append('name', input.name.trim());
    }
    if (input.image) {
      await appendImageToFormData(formData, 'image', input.image);
    }

    const response = await axiosInstance.patch<ApiSuccessResponse<BrandDto>>(
      ADMIN_BRANDS_ENDPOINTS.BY_ID(id),
      formData,
      { timeout: ADMIN_UPLOAD_TIMEOUT_MS },
    );
    return response.data.data;
  },

  async remove(id: string): Promise<void> {
    await axiosInstance.delete(ADMIN_BRANDS_ENDPOINTS.BY_ID(id));
  },
};
