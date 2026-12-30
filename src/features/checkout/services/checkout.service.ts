import { axiosInstance } from '@/api';
import type { ApiMessageData, ApiSuccessResponse } from '@/types/api';

import { CHECKOUT_ENDPOINTS, CHECKOUT_REQUEST_TIMEOUT_MS } from '../constants';
import type {
  CheckoutAddressDto,
  CreateOrderPayload,
  OrderDto,
  PaymobInitResponse,
} from '../types';

export async function getCheckoutAddresses(): Promise<CheckoutAddressDto[]> {
  const response = await axiosInstance.get<ApiSuccessResponse<CheckoutAddressDto[]>>(
    CHECKOUT_ENDPOINTS.ADDRESSES,
  );
  return response.data.data;
}

export async function createOrder(payload: CreateOrderPayload): Promise<OrderDto> {
  const response = await axiosInstance.post<ApiSuccessResponse<OrderDto>>(
    CHECKOUT_ENDPOINTS.ORDERS,
    payload,
    { timeout: CHECKOUT_REQUEST_TIMEOUT_MS },
  );
  return response.data.data;
}

export async function initPaymobPayment(orderId: string): Promise<PaymobInitResponse> {
  const response = await axiosInstance.post<ApiSuccessResponse<PaymobInitResponse>>(
    CHECKOUT_ENDPOINTS.PAY_ORDER(orderId),
    undefined,
    { timeout: CHECKOUT_REQUEST_TIMEOUT_MS },
  );
  return response.data.data;
}

export async function getOrderById(orderId: string): Promise<OrderDto> {
  const response = await axiosInstance.get<ApiSuccessResponse<OrderDto>>(
    CHECKOUT_ENDPOINTS.ORDER_BY_ID(orderId),
  );
  return response.data.data;
}

export async function cancelOrder(orderId: string): Promise<{ message: string }> {
  const response = await axiosInstance.delete<ApiSuccessResponse<ApiMessageData>>(
    CHECKOUT_ENDPOINTS.ORDER_BY_ID(orderId),
  );
  return response.data.data;
}

export const checkoutService = {
  getCheckoutAddresses,
  createOrder,
  initPaymobPayment,
  getOrderById,
  cancelOrder,
};
