import { axiosInstance } from '@/api';
import { buildPaginationParams, toPaginatedResponse } from '@/services/query/pagination';
import type { ApiPaginatedResponse, ApiSuccessResponse } from '@/types/api';
import type { PaginatedResponse } from '@/types/common';

import { ADMIN_CUSTOMERS_ENDPOINTS } from '../constants';
import type {
  AdminCustomersListParams,
  AuthUser,
  UpdateAdminCustomerInput,
  UpdateAdminCustomerRoleInput,
} from '../types';

function buildQueryParams(params?: AdminCustomersListParams): Record<string, string | number> {
  const { page, limit } = buildPaginationParams(params);
  const query: Record<string, string | number> = { page, limit };
  const search = params?.search?.trim();
  if (search) {
    query.search = search;
  }
  return query;
}

export const adminCustomersService = {
  async list(params?: AdminCustomersListParams): Promise<PaginatedResponse<AuthUser>> {
    const response = await axiosInstance.get<ApiPaginatedResponse<AuthUser>>(
      ADMIN_CUSTOMERS_ENDPOINTS.LIST,
      { params: buildQueryParams(params) },
    );
    return toPaginatedResponse(response.data);
  },

  async getById(id: string): Promise<AuthUser> {
    const response = await axiosInstance.get<ApiSuccessResponse<AuthUser>>(
      ADMIN_CUSTOMERS_ENDPOINTS.BY_ID(id),
    );
    return response.data.data;
  },

  async updateProfile(id: string, input: UpdateAdminCustomerInput): Promise<AuthUser> {
    const response = await axiosInstance.patch<ApiSuccessResponse<AuthUser>>(
      ADMIN_CUSTOMERS_ENDPOINTS.BY_ID(id),
      input,
    );
    return response.data.data;
  },

  async updateRole(id: string, input: UpdateAdminCustomerRoleInput): Promise<AuthUser> {
    const response = await axiosInstance.patch<ApiSuccessResponse<AuthUser>>(
      ADMIN_CUSTOMERS_ENDPOINTS.ROLE(id),
      input,
    );
    return response.data.data;
  },

  async remove(id: string): Promise<void> {
    await axiosInstance.delete(ADMIN_CUSTOMERS_ENDPOINTS.BY_ID(id));
  },
};
