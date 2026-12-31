import { Tabs } from 'expo-router';
import { Compass, Heart, Home, ShoppingBag, User } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useCartItemCount } from '@/features/cart';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { resolveTextStyle } from '@/theme';

export default function TabsLayout() {
  const { theme } = useAppTheme();
  const { language } = useDirection();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const cartCount = useCartItemCount();

  const labelStyle = resolveTextStyle('caption', language, { weight: 'medium' });
  const bottomPadding = Math.max(insets.bottom, theme.spacing.sm);
  const cartBadge = cartCount > 0 ? (cartCount > 99 ? '99+' : cartCount) : undefined;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.accentText,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          borderTopWidth: theme.sizing.borderWidth,
          height: theme.sizing.tabBarHeight + bottomPadding - theme.spacing.sm,
          paddingTop: theme.spacing.xs + theme.spacing.xxs,
          paddingBottom: bottomPadding,
        },
        tabBarLabelStyle: {
          fontFamily: labelStyle.fontFamily,
          fontSize: labelStyle.fontSize,
          lineHeight: labelStyle.lineHeight,
          letterSpacing: labelStyle.letterSpacing,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('tabs.home'),
          tabBarIcon: ({ color }) => <Home size={theme.sizing.iconSize.xl} color={color} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: t('tabs.explore'),
          tabBarIcon: ({ color }) => <Compass size={theme.sizing.iconSize.xl} color={color} />,
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: t('tabs.cart'),
          tabBarBadge: cartBadge,
          tabBarBadgeStyle: {
            backgroundColor: theme.colors.accent,
            color: theme.colors.accentForeground,
            fontSize: labelStyle.fontSize,
            fontFamily: labelStyle.fontFamily,
          },
          tabBarIcon: ({ color }) => <ShoppingBag size={theme.sizing.iconSize.xl} color={color} />,
        }}
      />
      <Tabs.Screen
        name="wishlist"
        options={{
          title: t('tabs.wishlist'),
          tabBarIcon: ({ color }) => <Heart size={theme.sizing.iconSize.xl} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t('tabs.profile'),
          tabBarIcon: ({ color }) => <User size={theme.sizing.iconSize.xl} color={color} />,
        }}
      />
    </Tabs>
  );
}
