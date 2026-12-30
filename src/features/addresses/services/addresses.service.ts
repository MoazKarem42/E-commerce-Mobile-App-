import { axiosInstance } from '@/api';
import type { ApiMessageData, ApiSuccessResponse } from '@/types/api';

import { ADDRESSES_ENDPOINTS } from '../constants';
import type { AddressDto, CreateAddressPayload, UpdateAddressPayload } from '../types';

export async function getAddresses(): Promise<AddressDto[]> {
  const response = await axiosInstance.get<ApiSuccessResponse<AddressDto[]>>(
    ADDRESSES_ENDPOINTS.LIST,
  );
  return response.data.data;
}

export async function createAddress(payload: CreateAddressPayload): Promise<AddressDto> {
  const response = await axiosInstance.post<ApiSuccessResponse<AddressDto>>(
    ADDRESSES_ENDPOINTS.CREATE,
    payload,
  );
  return response.data.data;
}

export async function updateAddress(
  addressId: string,
  payload: UpdateAddressPayload,
): Promise<AddressDto> {
  const response = await axiosInstance.patch<ApiSuccessResponse<AddressDto>>(
    ADDRESSES_ENDPOINTS.UPDATE(addressId),
    payload,
  );
  return response.data.data;
}

export async function deleteAddress(addressId: string): Promise<ApiMessageData> {
  const response = await axiosInstance.delete<ApiSuccessResponse<ApiMessageData>>(
    ADDRESSES_ENDPOINTS.DELETE(addressId),
  );
  return response.data.data;
}

export const addressesService = {
  getAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
};
