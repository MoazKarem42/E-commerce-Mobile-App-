import { Tabs, useRouter } from 'expo-router';
import { Compass, Heart, Home, Shield, ShoppingBag, User } from 'lucide-react-native';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { BottomNavigation, type BottomNavItem } from '@/components/layout/BottomNavigation';
import { isAdminRole } from '@/features/admin/shared';
import { useCurrentUserQuery } from '@/features/auth';
import { useCartItemCount } from '@/features/cart';
import { ROUTES } from '@/navigation/routes';
import { useAuthSession } from '@/navigation/useAuthSession';

const ADMIN_TAB_KEY = 'admin';

export default function TabsLayout() {
  const { t } = useTranslation();
  const router = useRouter();
  const { isAuthenticated } = useAuthSession();
  const currentUserQuery = useCurrentUserQuery({ enabled: isAuthenticated });
  const cartCount = useCartItemCount();

  const showAdminTab = isAuthenticated && isAdminRole(currentUserQuery.data?.role);

  const items = useMemo<BottomNavItem[]>(() => {
    const baseItems: BottomNavItem[] = [
      { key: 'index', label: t('tabs.home'), icon: Home },
      { key: 'explore', label: t('tabs.explore'), icon: Compass },
      {
        key: 'cart',
        label: t('tabs.cart'),
        icon: ShoppingBag,
        badgeCount: cartCount > 0 ? cartCount : undefined,
      },
      { key: 'wishlist', label: t('tabs.wishlist'), icon: Heart },
      { key: 'profile', label: t('tabs.profile'), icon: User },
    ];

    if (showAdminTab) {
      baseItems.push({ key: ADMIN_TAB_KEY, label: t('tabs.admin'), icon: Shield });
    }

    return baseItems;
  }, [cartCount, showAdminTab, t]);

  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => {
        const activeKey = props.state.routes[props.state.index]?.name ?? 'index';

        return (
          <BottomNavigation
            items={items}
            activeKey={activeKey}
            onSelect={(key) => {
              if (key === ADMIN_TAB_KEY) {
                router.push(ROUTES.ADMIN);
                return;
              }
              const targetRoute = props.state.routes.find((route) => route.name === key);
              if (!targetRoute) {
                return;
              }
              const focused = props.state.routes[props.state.index]?.key === targetRoute.key;
              const event = props.emitter.emit({
                type: 'tabPress',
                target: targetRoute.key,
                canPreventDefault: true,
              });
              if (!focused && !event.defaultPrevented) {
                props.navigateToTab(targetRoute.key);
              }
            }}
          />
        );
      }}
    >
      <Tabs.Screen name="index" options={{ title: t('tabs.home') }} />
      <Tabs.Screen name="explore" options={{ title: t('tabs.explore') }} />
      <Tabs.Screen name="cart" options={{ title: t('tabs.cart') }} />
      <Tabs.Screen name="wishlist" options={{ title: t('tabs.wishlist') }} />
      <Tabs.Screen name="profile" options={{ title: t('tabs.profile') }} />
    </Tabs>
  );
}
