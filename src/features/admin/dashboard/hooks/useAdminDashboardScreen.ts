import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';

import { useCurrentUserQuery } from '@/features/auth';
import { useDirection } from '@/hooks/useDirection';
import {
  adminBrandFormRoute,
  adminCategoryFormRoute,
  adminOrderDetailRoute,
  adminProductFormRoute,
  ROUTES,
} from '@/navigation/routes';
import type { AppLanguage } from '@/types/common';
import { formatTimestamp } from '@/utils/format';

import type {
  AdminDashboardCounts,
  AdminOrderStatus,
  AdminRecentOrderDto,
  AdminRecentOrderViewModel,
} from '../types';
import { useAdminDashboardCountsQuery, useAdminRecentOrdersQuery } from './useAdminDashboardQuery';

const RECENT_ORDERS_LIMIT = 5;

function formatShortOrderId(id: string): string {
  return id.slice(-6).toUpperCase();
}

function formatRecentOrderDate(isoDate: string, language: AppLanguage): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return '—';
  }
  const locale = language === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US';
  try {
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(parsed);
  } catch {
    return formatTimestamp(parsed, 'MMM d, yyyy');
  }
}

function deriveOrderStatus(order: AdminRecentOrderDto): AdminOrderStatus {
  if (order.isCancelled) {
    return 'cancelled';
  }
  if (order.isDelivered) {
    return 'delivered';
  }
  return 'pending';
}

function resolveCustomerLabel(user: AdminRecentOrderDto['user']): string {
  if (!user || typeof user === 'string') {
    return '';
  }
  return user.name?.trim() || user.email?.trim() || '';
}

function toRecentOrderViewModel(
  order: AdminRecentOrderDto,
  language: AppLanguage,
): AdminRecentOrderViewModel {
  const itemsCount = order.cartItems.reduce((sum, item) => sum + (item.count || 0), 0);

  return {
    id: order._id,
    shortId: formatShortOrderId(order._id),
    customerLabel: resolveCustomerLabel(order.user),
    formattedDate: formatRecentOrderDate(order.createdAt, language),
    itemsCount,
    totalOrderPrice: order.totalOrderPrice,
    status: deriveOrderStatus(order),
    isPaid: order.isPaid,
  };
}

export interface UseAdminDashboardScreenResult {
  userName: string | undefined;
  counts: AdminDashboardCounts | undefined;
  isCountsLoading: boolean;
  isCountsError: boolean;
  countsError: unknown;
  recentOrders: AdminRecentOrderViewModel[];
  isOrdersLoading: boolean;
  isOrdersError: boolean;
  ordersError: unknown;
  isFullError: boolean;
  fullError: unknown;
  isRefreshing: boolean;
  handlers: {
    handleRefresh: () => void;
    retryCounts: () => void;
    retryOrders: () => void;
    openProducts: () => void;
    openCategories: () => void;
    openBrands: () => void;
    openOrders: () => void;
    openOrderDetail: (orderId: string) => void;
    openCoupons: () => void;
    openCustomers: () => void;
    openReviews: () => void;
    openBlogs: () => void;
    openContent: () => void;
    openSettings: () => void;
    openAddProduct: () => void;
    openAddCategory: () => void;
    openAddBrand: () => void;
  };
}

export function useAdminDashboardScreen(): UseAdminDashboardScreenResult {
  const router = useRouter();
  const { language } = useDirection();
  const currentUserQuery = useCurrentUserQuery();
  const countsQuery = useAdminDashboardCountsQuery();
  const recentOrdersQuery = useAdminRecentOrdersQuery(RECENT_ORDERS_LIMIT);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const recentOrders = useMemo<AdminRecentOrderViewModel[]>(() => {
    const orders = recentOrdersQuery.data ?? [];
    return orders.map((order) => toRecentOrderViewModel(order, language));
  }, [recentOrdersQuery.data, language]);

  const handleRefresh = useCallback(() => {
    setIsRefreshing(true);
    void Promise.allSettled([countsQuery.refetch(), recentOrdersQuery.refetch()]).finally(() => {
      setIsRefreshing(false);
    });
  }, [countsQuery, recentOrdersQuery]);

  const retryCounts = useCallback(() => {
    void countsQuery.refetch();
  }, [countsQuery]);

  const retryOrders = useCallback(() => {
    void recentOrdersQuery.refetch();
  }, [recentOrdersQuery]);

  const openProducts = useCallback(() => {
    router.replace(ROUTES.ADMIN_PRODUCTS);
  }, [router]);

  const openCategories = useCallback(() => {
    router.replace(ROUTES.ADMIN_CATEGORIES);
  }, [router]);

  const openBrands = useCallback(() => {
    router.replace(ROUTES.ADMIN_BRANDS);
  }, [router]);

  const openOrders = useCallback(() => {
    router.replace(ROUTES.ADMIN_ORDERS);
  }, [router]);

  const openOrderDetail = useCallback(
    (orderId: string) => {
      router.push(adminOrderDetailRoute(orderId));
    },
    [router],
  );

  const openCoupons = useCallback(() => {
    router.push(ROUTES.ADMIN_COUPONS);
  }, [router]);

  const openCustomers = useCallback(() => {
    router.push(ROUTES.ADMIN_CUSTOMERS);
  }, [router]);

  const openReviews = useCallback(() => {
    router.push(ROUTES.ADMIN_REVIEWS);
  }, [router]);

  const openBlogs = useCallback(() => {
    router.push(ROUTES.ADMIN_BLOGS);
  }, [router]);

  const openContent = useCallback(() => {
    router.push(ROUTES.ADMIN_CONTENT);
  }, [router]);

  const openSettings = useCallback(() => {
    router.push(ROUTES.ADMIN_SETTINGS);
  }, [router]);

  const openAddProduct = useCallback(() => {
    router.push(adminProductFormRoute());
  }, [router]);

  const openAddCategory = useCallback(() => {
    router.push(adminCategoryFormRoute({ type: 'category' }));
  }, [router]);

  const openAddBrand = useCallback(() => {
    router.push(adminBrandFormRoute());
  }, [router]);

  const isFullError =
    countsQuery.isError &&
    !countsQuery.data &&
    recentOrdersQuery.isError &&
    !recentOrdersQuery.data;

  return {
    userName: currentUserQuery.data?.name,
    counts: countsQuery.data,
    isCountsLoading: countsQuery.isPending,
    isCountsError: countsQuery.isError,
    countsError: countsQuery.error,
    recentOrders,
    isOrdersLoading: recentOrdersQuery.isPending,
    isOrdersError: recentOrdersQuery.isError,
    ordersError: recentOrdersQuery.error,
    isFullError,
    fullError: countsQuery.error ?? recentOrdersQuery.error,
    isRefreshing,
    handlers: {
      handleRefresh,
      retryCounts,
      retryOrders,
      openProducts,
      openCategories,
      openBrands,
      openOrders,
      openOrderDetail,
      openCoupons,
      openCustomers,
      openReviews,
      openBlogs,
      openContent,
      openSettings,
      openAddProduct,
      openAddCategory,
      openAddBrand,
    },
  };
}
