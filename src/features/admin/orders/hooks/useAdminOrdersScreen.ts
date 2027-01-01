import type { FlashListRef } from '@shopify/flash-list';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { type RefObject, useCallback, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { DEFAULT_PAGE_NUMBER } from '@/constants/pagination';
import { mapAdminError } from '@/features/admin/shared';
import { formatOrderNumber, getOrderStatus } from '@/features/orders';
import { useDirection } from '@/hooks/useDirection';
import { adminOrderDetailRoute } from '@/navigation/routes';
import { queryKeys } from '@/services/query/query-keys';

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
import { useAdminOrdersListQuery } from './useAdminOrdersQueries';

export interface UseAdminOrdersScreenResult {
  listRef: RefObject<FlashListRef<AdminOrderRowViewModel> | null>;
  statusFilter: AdminOrderStatusFilter;
  paymentFilter: AdminOrderPaymentFilter;
  activeSheetFilterCount: number;
  hasActiveFilters: boolean;
  isFilterSheetOpen: boolean;
  items: AdminOrderRowViewModel[];
  page: number;
  pageSize: number;
  totalPages: number | undefined;
  totalItems: number | undefined;
  totalCount: number | undefined;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  isFetchingPage: boolean;
  isInitialLoading: boolean;
  isRefreshing: boolean;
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
    onPageChange: (nextPage: number) => void;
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
  const listRef = useRef<FlashListRef<AdminOrderRowViewModel> | null>(null);

  const [statusFilter, setStatusFilter] = useState<AdminOrderStatusFilter>('all');
  const [paymentFilter, setPaymentFilter] = useState<AdminOrderPaymentFilter>('all');
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const filterKey = `${statusFilter}:${paymentFilter}`;
  const [pagination, setPagination] = useState({ key: filterKey, page: DEFAULT_PAGE_NUMBER });
  const page = pagination.key === filterKey ? pagination.page : DEFAULT_PAGE_NUMBER;

  const filterParams = useMemo(
    () => buildAdminOrdersFilterParams(statusFilter, paymentFilter),
    [paymentFilter, statusFilter],
  );

  const queryParams = useMemo(
    () => ({
      page,
      limit: ADMIN_ORDERS_DEFAULTS.PAGE_LIMIT,
      ...filterParams,
    }),
    [filterParams, page],
  );

  const ordersQuery = useAdminOrdersListQuery(queryParams);

  const rawOrders = useMemo(() => ordersQuery.data?.items ?? [], [ordersQuery.data?.items]);

  const noCustomerLabel = t('admin.orders.noCustomer');

  const items = useMemo<AdminOrderRowViewModel[]>(
    () => rawOrders.map((order) => toOrderRowViewModel(order, language, noCustomerLabel)),
    [language, noCustomerLabel, rawOrders],
  );

  const meta = ordersQuery.data?.meta;
  const totalItems = meta?.totalItems;
  const totalPages = meta?.totalPages;
  const hasNextPage = meta?.hasNextPage ?? false;
  const hasPreviousPage = meta?.hasPreviousPage ?? page > DEFAULT_PAGE_NUMBER;
  const isFetchingPage = ordersQuery.isPlaceholderData && ordersQuery.isFetching;
  const activeSheetFilterCount = paymentFilter === 'all' ? 0 : 1;
  const hasActiveFilters = statusFilter !== 'all' || paymentFilter !== 'all';
  const isInitialLoading = ordersQuery.isPending && !ordersQuery.data;
  const isErrorState = ordersQuery.isError && !ordersQuery.data;
  const errorMessage = ordersQuery.isError
    ? mapAdminError(ordersQuery.error, t).message
    : undefined;

  const scrollToTop = useCallback(() => {
    listRef.current?.scrollToOffset({ offset: 0, animated: true });
  }, []);

  const onSelectStatus = useCallback(
    (status: AdminOrderStatusFilter) => {
      setStatusFilter(status);
      setPagination({ key: `${status}:${paymentFilter}`, page: DEFAULT_PAGE_NUMBER });
    },
    [paymentFilter],
  );

  const onOpenFilters = useCallback(() => {
    setIsFilterSheetOpen(true);
  }, []);

  const onCloseFilters = useCallback(() => {
    setIsFilterSheetOpen(false);
  }, []);

  const onApplyPaymentFilter = useCallback(
    (payment: AdminOrderPaymentFilter) => {
      setPaymentFilter(payment);
      setPagination({ key: `${statusFilter}:${payment}`, page: DEFAULT_PAGE_NUMBER });
      setIsFilterSheetOpen(false);
    },
    [statusFilter],
  );

  const onResetPaymentFilter = useCallback(() => {
    setPaymentFilter('all');
    setPagination({ key: `${statusFilter}:all`, page: DEFAULT_PAGE_NUMBER });
    setIsFilterSheetOpen(false);
  }, [statusFilter]);

  const onClearAllFilters = useCallback(() => {
    setStatusFilter('all');
    setPaymentFilter('all');
    setPagination({ key: 'all:all', page: DEFAULT_PAGE_NUMBER });
  }, []);

  const onRefresh = useCallback(() => {
    setIsRefreshing(true);
    const task =
      page !== DEFAULT_PAGE_NUMBER
        ? (setPagination({ key: filterKey, page: DEFAULT_PAGE_NUMBER }),
          scrollToTop(),
          queryClient.invalidateQueries({ queryKey: queryKeys.orders.adminLists() }))
        : ordersQuery.refetch();
    void task.finally(() => {
      setIsRefreshing(false);
    });
  }, [filterKey, ordersQuery, page, queryClient, scrollToTop]);

  const onPageChange = useCallback(
    (nextPage: number) => {
      setPagination({ key: filterKey, page: nextPage });
      scrollToTop();
    },
    [filterKey, scrollToTop],
  );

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
    listRef,
    statusFilter,
    paymentFilter,
    activeSheetFilterCount,
    hasActiveFilters,
    isFilterSheetOpen,
    items,
    page,
    pageSize: ADMIN_ORDERS_DEFAULTS.PAGE_LIMIT,
    totalPages,
    totalItems,
    totalCount: totalItems,
    hasNextPage,
    hasPreviousPage,
    isFetchingPage,
    isInitialLoading,
    isRefreshing,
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
      onPageChange,
      onRetry,
      onOpenOrderDetail,
    },
  };
}
