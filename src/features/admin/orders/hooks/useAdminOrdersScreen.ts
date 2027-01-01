import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { mapAdminError } from '@/features/admin/shared';
import { formatOrderNumber, getOrderStatus } from '@/features/orders';
import { useDirection } from '@/hooks/useDirection';
import { adminOrderDetailRoute } from '@/navigation/routes';
import { flattenPaginatedPages, resetInfiniteQueryToFirstPage } from '@/services/query/pagination';

import {
  ADMIN_ORDERS_DEFAULTS,
  buildAdminOrdersFilterParams,
  formatAdminOrderDate,
  resolveAdminOrderCustomer,
} from '../constants';
import type {
  AdminOrderPaymentFilter,
  AdminOrderRowViewModel,
  AdminOrderStatusFilter,
  OrderDto,
} from '../types';
import { buildAdminOrdersQueryKey, useAdminOrdersInfiniteQuery } from './useAdminOrdersQueries';

export interface UseAdminOrdersScreenResult {
  statusFilter: AdminOrderStatusFilter;
  paymentFilter: AdminOrderPaymentFilter;
  activeSheetFilterCount: number;
  hasActiveFilters: boolean;
  isFilterSheetOpen: boolean;
  items: AdminOrderRowViewModel[];
  totalCount: number | undefined;
  isInitialLoading: boolean;
  isRefreshing: boolean;
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
  isErrorState: boolean;
  errorMessage: string | undefined;
  handlers: {
    onSelectStatus: (status: AdminOrderStatusFilter) => void;
    onOpenFilters: () => void;
    onCloseFilters: () => void;
    onApplyPaymentFilter: (payment: AdminOrderPaymentFilter) => void;
    onResetPaymentFilter: () => void;
    onClearAllFilters: () => void;
    onRefresh: () => void;
    onLoadMore: () => void;
    onRetry: () => void;
    onOpenOrderDetail: (orderId: string) => void;
  };
}

function toOrderRowViewModel(
  order: OrderDto,
  language: 'en' | 'ar',
  noCustomerLabel: string,
): AdminOrderRowViewModel {
  const customer = resolveAdminOrderCustomer(order.user);
  const customerIdentity = customer.name || customer.email;
  const phone = order.shippingAddress?.phone?.trim() || customer.phone;
  const city = order.shippingAddress?.city?.trim();

  const lineParts = [customerIdentity, phone, city].filter((part): part is string => Boolean(part));
  const itemsCount = order.cartItems.reduce((sum, item) => sum + (item.count || 0), 0);

  return {
    id: order._id,
    shortId: formatOrderNumber(order._id),
    status: getOrderStatus(order),
    isPaid: order.isPaid,
    totalOrderPrice: order.totalOrderPrice,
    itemsCount,
    formattedDate: formatAdminOrderDate(order.createdAt, language),
    customerLine: lineParts.length > 0 ? lineParts.join(' · ') : noCustomerLabel,
    paymentMethodType: order.paymentMethodType,
  };
}

export function useAdminOrdersScreen(): UseAdminOrdersScreenResult {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { language } = useDirection();

  const [statusFilter, setStatusFilter] = useState<AdminOrderStatusFilter>('all');
  const [paymentFilter, setPaymentFilter] = useState<AdminOrderPaymentFilter>('all');
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const filterParams = useMemo(
    () => buildAdminOrdersFilterParams(statusFilter, paymentFilter),
    [paymentFilter, statusFilter],
  );

  const queryParams = useMemo(
    () => ({
      limit: ADMIN_ORDERS_DEFAULTS.PAGE_LIMIT,
      ...filterParams,
    }),
    [filterParams],
  );

  const ordersQuery = useAdminOrdersInfiniteQuery(queryParams);
  const queryKey = useMemo(() => buildAdminOrdersQueryKey(queryParams), [queryParams]);

  const rawOrders = useMemo<OrderDto[]>(
    () => flattenPaginatedPages(ordersQuery.data?.pages, (item) => item._id),
    [ordersQuery.data?.pages],
  );

  const noCustomerLabel = t('admin.orders.noCustomer');

  const items = useMemo<AdminOrderRowViewModel[]>(
    () => rawOrders.map((order) => toOrderRowViewModel(order, language, noCustomerLabel)),
    [language, noCustomerLabel, rawOrders],
  );

  const totalCount = ordersQuery.data?.pages[0]?.meta.totalItems;
  const activeSheetFilterCount = paymentFilter === 'all' ? 0 : 1;
  const hasActiveFilters = statusFilter !== 'all' || paymentFilter !== 'all';
  const isInitialLoading = ordersQuery.isPending && items.length === 0;
  const isErrorState = ordersQuery.isError && items.length === 0;
  const errorMessage = ordersQuery.isError
    ? mapAdminError(ordersQuery.error, t).message
    : undefined;

  const onSelectStatus = useCallback((status: AdminOrderStatusFilter) => {
    setStatusFilter(status);
  }, []);

  const onOpenFilters = useCallback(() => {
    setIsFilterSheetOpen(true);
  }, []);

  const onCloseFilters = useCallback(() => {
    setIsFilterSheetOpen(false);
  }, []);

  const onApplyPaymentFilter = useCallback((payment: AdminOrderPaymentFilter) => {
    setPaymentFilter(payment);
    setIsFilterSheetOpen(false);
  }, []);

  const onResetPaymentFilter = useCallback(() => {
    setPaymentFilter('all');
    setIsFilterSheetOpen(false);
  }, []);

  const onClearAllFilters = useCallback(() => {
    setStatusFilter('all');
    setPaymentFilter('all');
  }, []);

  const onRefresh = useCallback(() => {
    setIsRefreshing(true);
    void resetInfiniteQueryToFirstPage(queryClient, queryKey).finally(() => {
      setIsRefreshing(false);
    });
  }, [queryClient, queryKey]);

  const onLoadMore = useCallback(() => {
    if (ordersQuery.hasNextPage && !ordersQuery.isFetchingNextPage) {
      void ordersQuery.fetchNextPage();
    }
  }, [ordersQuery]);

  const onRetry = useCallback(() => {
    void ordersQuery.refetch();
  }, [ordersQuery]);

  const onOpenOrderDetail = useCallback(
    (orderId: string) => {
      router.push(adminOrderDetailRoute(orderId));
    },
    [router],
  );

  return {
    statusFilter,
    paymentFilter,
    activeSheetFilterCount,
    hasActiveFilters,
    isFilterSheetOpen,
    items,
    totalCount,
    isInitialLoading,
    isRefreshing,
    isFetchingNextPage: ordersQuery.isFetchingNextPage,
    hasNextPage: Boolean(ordersQuery.hasNextPage),
    isErrorState,
    errorMessage,
    handlers: {
      onSelectStatus,
      onOpenFilters,
      onCloseFilters,
      onApplyPaymentFilter,
      onResetPaymentFilter,
      onClearAllFilters,
      onRefresh,
      onLoadMore,
      onRetry,
      onOpenOrderDetail,
    },
  };
}
