import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/services/query/query-keys';

import { adminDashboardService } from '../services';
import type { AdminDashboardCounts, AdminRecentOrderDto } from '../types';

export function useAdminDashboardCountsQuery() {
  return useQuery<AdminDashboardCounts>({
    queryKey: queryKeys.admin.counts(),
    queryFn: () => adminDashboardService.getCounts(),
  });
}

export function useAdminRecentOrdersQuery(limit = 5) {
  return useQuery<AdminRecentOrderDto[]>({
    queryKey: queryKeys.admin.recentOrders(limit),
    queryFn: () => adminDashboardService.getRecentOrders(limit),
  });
}
