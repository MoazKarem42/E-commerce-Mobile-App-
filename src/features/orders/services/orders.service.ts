import { axiosInstance } from '@/api';
import { buildPaginationParams, toPaginatedResponse } from '@/services/query/pagination';
import type { ApiMessageData, ApiPaginatedResponse, ApiSuccessResponse } from '@/types/api';
import type { PaginatedResponse } from '@/types/common';

import { DEFAULT_ORDERS_LIMIT, ORDERS_ENDPOINTS } from '../constants';
import type { MyOrdersQueryParams, OrderDto } from '../types';

export async function getMyOrders(
  params?: MyOrdersQueryParams,
): Promise<PaginatedResponse<OrderDto>> {
  const { page, limit } = buildPaginationParams({
    page: params?.page,
    limit: params?.limit ?? DEFAULT_ORDERS_LIMIT,
  });

  const response = await axiosInstance.get<ApiPaginatedResponse<OrderDto>>(
    ORDERS_ENDPOINTS.MY_ORDERS,
    { params: { page, limit } },
  );

  return toPaginatedResponse(response.data);
}

export async function getOrderById(orderId: string): Promise<OrderDto> {
  const response = await axiosInstance.get<ApiSuccessResponse<OrderDto>>(
    ORDERS_ENDPOINTS.ORDER_BY_ID(orderId),
  );
  return response.data.data;
}

export async function cancelOrder(orderId: string): Promise<ApiMessageData> {
  const response = await axiosInstance.delete<ApiSuccessResponse<ApiMessageData>>(
    ORDERS_ENDPOINTS.ORDER_BY_ID(orderId),
  );
  return response.data.data;
}

export const ordersService = {
  getMyOrders,
  getOrderById,
  cancelOrder,
};
