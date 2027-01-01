import { useRouter } from 'expo-router';
import { FolderTree, LayoutDashboard, Package, ShoppingBag, Tag } from 'lucide-react-native';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { StyleProp, ViewStyle } from 'react-native';

import { BottomNavigation, type BottomNavItem } from '@/components/layout/BottomNavigation';
import { ROUTES } from '@/navigation/routes';

export type AdminTabKey = 'overview' | 'orders' | 'products' | 'categories' | 'brands';

export interface AdminBottomNavProps {
  activeTab: AdminTabKey;
  includeSafeAreaBottom?: boolean;
  style?: StyleProp<ViewStyle>;
}

type AdminTabRoute =
  | typeof ROUTES.ADMIN
  | typeof ROUTES.ADMIN_ORDERS
  | typeof ROUTES.ADMIN_PRODUCTS
  | typeof ROUTES.ADMIN_CATEGORIES
  | typeof ROUTES.ADMIN_BRANDS;

const TAB_ROUTES: Record<AdminTabKey, AdminTabRoute> = {
  overview: ROUTES.ADMIN,
  orders: ROUTES.ADMIN_ORDERS,
  products: ROUTES.ADMIN_PRODUCTS,
  categories: ROUTES.ADMIN_CATEGORIES,
  brands: ROUTES.ADMIN_BRANDS,
};

export function AdminBottomNav({
  activeTab,
  includeSafeAreaBottom = true,
  style,
}: AdminBottomNavProps) {
  const router = useRouter();
  const { t } = useTranslation();

  const items = useMemo<BottomNavItem[]>(
    () => [
      { key: 'overview', label: t('admin.nav.overview'), icon: LayoutDashboard },
      { key: 'orders', label: t('admin.nav.orders'), icon: ShoppingBag },
      { key: 'products', label: t('admin.nav.products'), icon: Package },
      { key: 'categories', label: t('admin.nav.categories'), icon: FolderTree },
      { key: 'brands', label: t('admin.nav.brands'), icon: Tag },
    ],
    [t],
  );

  const handleSelect = (key: string) => {
    const nextTab = key as AdminTabKey;
    if (nextTab === activeTab) {
      return;
    }
    router.replace(TAB_ROUTES[nextTab]);
  };

  return (
    <BottomNavigation
      items={items}
      activeKey={activeTab}
      onSelect={handleSelect}
      includeSafeAreaBottom={includeSafeAreaBottom}
      style={style}
    />
  );
}
