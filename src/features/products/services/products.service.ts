import { axiosInstance } from '@/api';
import { toPaginatedResponse } from '@/services/query/pagination';
import type { ApiPaginatedResponse, ApiSuccessResponse } from '@/types/api';
import type { PaginatedResponse } from '@/types/common';

import { PRODUCTS_ENDPOINTS } from '../constants';
import type { ProductDetailDto, ProductListItemDto, ProductListParams } from '../types';
import { normalizeProductListParams } from './products.helpers';

export const productsService = {
  async getProducts(params?: ProductListParams): Promise<PaginatedResponse<ProductListItemDto>> {
    const queryParams = normalizeProductListParams(params);
    const response = await axiosInstance.get<ApiPaginatedResponse<ProductListItemDto>>(
      PRODUCTS_ENDPOINTS.PRODUCTS,
      { params: queryParams },
    );
    return toPaginatedResponse(response.data);
  },

  async getProductById(productId: string): Promise<ProductDetailDto> {
    const response = await axiosInstance.get<ApiSuccessResponse<ProductDetailDto>>(
      PRODUCTS_ENDPOINTS.PRODUCT_BY_ID(productId),
    );
    return response.data.data;
  },
};
