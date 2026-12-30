import { axiosInstance } from '@/api';
import { toPaginatedResponse } from '@/services/query/pagination';
import type { ApiPaginatedResponse, ApiSuccessResponse } from '@/types/api';
import type { PaginatedResponse } from '@/types/common';

import { BRANDS_ENDPOINTS } from '../constants';
import type { BrandDto, BrandsListParams } from '../types';

function buildBrandsQueryParams(params?: BrandsListParams): Record<string, string | number> {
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
  return query;
}

export const brandsService = {
  async getBrands(params?: BrandsListParams): Promise<PaginatedResponse<BrandDto>> {
    const response = await axiosInstance.get<ApiPaginatedResponse<BrandDto>>(
      BRANDS_ENDPOINTS.LIST,
      { params: buildBrandsQueryParams(params) },
    );
    return toPaginatedResponse(response.data);
  },

  async getBrandById(id: string): Promise<BrandDto> {
    const response = await axiosInstance.get<ApiSuccessResponse<BrandDto>>(
      BRANDS_ENDPOINTS.BY_ID(id),
    );
    return response.data.data;
  },
};
