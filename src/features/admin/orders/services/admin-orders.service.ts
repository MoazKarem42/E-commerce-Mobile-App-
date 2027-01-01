import { axiosInstance } from '@/api';
import { buildPaginationParams, toPaginatedResponse } from '@/services/query/pagination';
import type { ApiPaginatedResponse, ApiSuccessResponse } from '@/types/api';
import type { PaginatedResponse } from '@/types/common';

import { ADMIN_ORDERS_DEFAULTS, ADMIN_ORDERS_ENDPOINTS } from '../constants';
import type { AdminOrdersQueryParams, OrderDto } from '../types';

export const adminOrdersService = {
  async list(params?: AdminOrdersQueryParams): Promise<PaginatedResponse<OrderDto>> {
    const pagination = buildPaginationParams({
      page: params?.page,
      limit: params?.limit ?? ADMIN_ORDERS_DEFAULTS.PAGE_LIMIT,
    });

    const queryParams: AdminOrdersQueryParams = {
      ...pagination,
      ...(params?.isDelivered ? { isDelivered: params.isDelivered } : {}),
      ...(params?.isPaid ? { isPaid: params.isPaid } : {}),
      ...(params?.isCancelled ? { isCancelled: params.isCancelled } : {}),
    };

    const response = await axiosInstance.get<ApiPaginatedResponse<OrderDto>>(
      ADMIN_ORDERS_ENDPOINTS.LIST,
      { params: queryParams },
    );
    return toPaginatedResponse(response.data);
  },

  async getById(orderId: string): Promise<OrderDto> {
    const response = await axiosInstance.get<ApiSuccessResponse<OrderDto>>(
      ADMIN_ORDERS_ENDPOINTS.BY_ID(orderId),
    );
    return response.data.data;
  },

  async markDelivered(orderId: string): Promise<OrderDto> {
    const response = await axiosInstance.patch<ApiSuccessResponse<OrderDto>>(
      ADMIN_ORDERS_ENDPOINTS.DELIVER(orderId),
    );
    return response.data.data;
  },

  async cancel(orderId: string): Promise<void> {
    await axiosInstance.delete(ADMIN_ORDERS_ENDPOINTS.CANCEL(orderId));
  },
};
