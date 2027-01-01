import { axiosInstance, normalizeApiError } from '@/api';
import type { ApiPaginatedResponse } from '@/types/api';

import type { AdminDashboardCounts, AdminRecentOrderDto } from '../types';

const COUNT_PARAMS = { page: 1, limit: 1 } as const;

async function fetchResourceCount(endpoint: string): Promise<number> {
  const response = await axiosInstance.get<ApiPaginatedResponse<unknown>>(endpoint, {
    params: COUNT_PARAMS,
  });
  return response.data.pagination.count;
}

function readSettledCount(result: PromiseSettledResult<number>): number | null {
  return result.status === 'fulfilled' ? result.value : null;
}

export const adminDashboardService = {
  async getCounts(): Promise<AdminDashboardCounts> {
    const results = await Promise.allSettled([
      fetchResourceCount('/products'),
      fetchResourceCount('/categories'),
      fetchResourceCount('/sub-categories'),
      fetchResourceCount('/brands'),
      fetchResourceCount('/orders/admin'),
      fetchResourceCount('/admin/users'),
      fetchResourceCount('/reviews'),
      fetchResourceCount('/blogs'),
      fetchResourceCount('/contact'),
    ]);

    const allRejected = results.every((result) => result.status === 'rejected');
    if (allRejected) {
      const firstRejected = results.find(
        (result): result is PromiseRejectedResult => result.status === 'rejected',
      );
      throw firstRejected ? firstRejected.reason : normalizeApiError(null);
    }

    return {
      productsCount: readSettledCount(results[0]),
      categoriesCount: readSettledCount(results[1]),
      subCategoriesCount: readSettledCount(results[2]),
      brandsCount: readSettledCount(results[3]),
      ordersCount: readSettledCount(results[4]),
      customersCount: readSettledCount(results[5]),
      reviewsCount: readSettledCount(results[6]),
      blogsCount: readSettledCount(results[7]),
      contactsCount: readSettledCount(results[8]),
    };
  },

  async getRecentOrders(limit = 5): Promise<AdminRecentOrderDto[]> {
    const response = await axiosInstance.get<ApiPaginatedResponse<AdminRecentOrderDto>>(
      '/orders/admin',
      {
        params: { page: 1, limit },
      },
    );
    return response.data.data;
  },
};
