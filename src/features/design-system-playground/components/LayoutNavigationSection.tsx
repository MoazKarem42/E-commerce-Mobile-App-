import {
  Grid2X2,
  Home,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingCart,
  Tag,
  User,
} from 'lucide-react-native';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  AppHeader,
  BottomNavigation,
  type BottomNavItem,
  ListGroup,
  ListRow,
  ScreenHeader,
  SectionHeader,
  StickyActionBar,
} from '@/components/layout';
import { AppButton, AppSurface, AppText } from '@/components/ui';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { formatCurrency } from '@/utils/format';

import { PlaygroundGroup, PlaygroundSection } from './PlaygroundSection';

export function LayoutNavigationSection() {
  const { theme } = useAppTheme();
  const { language, rowDirection } = useDirection();
  const isAr = language === 'ar';

  const [activeTab, setActiveTab] = useState('home');

  const navItems: BottomNavItem[] = [
    { key: 'home', label: isAr ? 'الرئيسية' : 'Home', icon: Home },
    { key: 'categories', label: isAr ? 'الأقسام' : 'Catalog', icon: Grid2X2 },
    { key: 'cart', label: isAr ? 'السلة' : 'Cart', icon: ShoppingCart, badgeCount: 3 },
    { key: 'deals', label: isAr ? 'العروض' : 'Deals', icon: Tag },
    { key: 'profile', label: isAr ? 'حسابي' : 'Profile', icon: User },
  ];

  return (
    <PlaygroundSection
      title={isAr ? 'التخطيط والتنقل (Layout)' : 'Layout & Navigation'}
      subtitle={
        isAr
          ? 'معاينات مدمجة للرؤوس والقوائم وشريط التنقل السفلي وشريط الإجراءات الثابت.'
          : 'Embedded previews of headers, section headers, list groups, bottom nav, and sticky bar.'
      }
    >
      <PlaygroundGroup label="AppHeader">
        <AppSurface variant="card" padding="none" style={styles.clip}>
          <AppHeader
            greeting={isAr ? 'أهلاً بك، عمر' : 'Welcome back, Omar'}
            languageLabel={isAr ? 'EN' : 'AR'}
            onToggleLanguage={() => {}}
            onNotificationPress={() => {}}
            notificationBadge="2"
          />
        </AppSurface>
      </PlaygroundGroup>

      <PlaygroundGroup label="ScreenHeader (stack · auth · minimal)">
        <View style={{ gap: theme.spacing.sm }}>
          <AppSurface variant="card" padding="none" style={styles.clip}>
            <ScreenHeader
              variant="stack"
              title={isAr ? 'تفاصيل المنتج' : 'Product details'}
              showBack
              onBackPress={() => {}}
            />
          </AppSurface>

          <AppSurface variant="card" padding="none" style={styles.clip}>
            <ScreenHeader
              variant="auth"
              title={isAr ? 'تسجيل الدخول' : 'Sign in'}
              subtitle={isAr ? 'أدخل بيانات حسابك للمتابعة' : 'Enter your credentials to continue'}
              showBack
              onBackPress={() => {}}
            />
          </AppSurface>

          <AppSurface variant="card" padding="none" style={styles.clip}>
            <ScreenHeader variant="minimal" showBack onBackPress={() => {}} />
          </AppSurface>
        </View>
      </PlaygroundGroup>

      <PlaygroundGroup label="SectionHeader">
        <AppSurface variant="card" padding="md" style={{ gap: theme.spacing.md }}>
          <SectionHeader
            title={isAr ? 'الأكثر مبيعاً' : 'Best sellers'}
            size="lg"
            actionLabel={isAr ? 'عرض الكل' : 'See all'}
            onActionPress={() => {}}
          />
          <SectionHeader
            title={isAr ? 'مواصفات تقنية' : 'Specifications'}
            size="eyebrow"
            trailingValue="12"
          />
        </AppSurface>
      </PlaygroundGroup>

      <PlaygroundGroup label="ListGroup · ListRow (menu & keyValue)">
        <ListGroup title={isAr ? 'حسابي' : 'Account'}>
          <ListRow
            variant="menu"
            leadingIcon={Package}
            title={isAr ? 'طلباتي' : 'My orders'}
            subtitle={isAr ? 'تتبع الشحنات والطلبات السابقة' : 'Track active and past deliveries'}
            value="2"
            onPress={() => {}}
          />
          <ListRow
            variant="menu"
            leadingIcon={MapPin}
            title={isAr ? 'العناوين المحفوظة' : 'Saved addresses'}
            onPress={() => {}}
          />
          <ListRow
            variant="menu"
            leadingIcon={ShieldCheck}
            title={isAr ? 'الضمان والدعم' : 'Warranty & support'}
            onPress={() => {}}
          />
        </ListGroup>

        <ListGroup title={isAr ? 'المواصفات' : 'Specs'}>
          <ListRow
            variant="keyValue"
            title={isAr ? 'المعالج' : 'Processor'}
            value="Dimensity 7200 Pro"
          />
          <ListRow
            variant="keyValue"
            title={isAr ? 'الشحن' : 'Shipping'}
            value={isAr ? 'مجاني' : 'Free'}
            valueTone="success"
          />
          <ListRow
            variant="keyValue"
            title={isAr ? 'الضمان' : 'Warranty'}
            value={isAr ? 'سنتان' : '2 years'}
            valueTone="accent"
          />
        </ListGroup>
      </PlaygroundGroup>

      <PlaygroundGroup label="BottomNavigation (interactive 5-tab preview)">
        <AppSurface variant="card" padding="none" style={styles.clip}>
          <BottomNavigation
            items={navItems}
            activeKey={activeTab}
            onSelect={setActiveTab}
            includeSafeAreaBottom={false}
          />
        </AppSurface>
      </PlaygroundGroup>

      <PlaygroundGroup label="StickyActionBar">
        <AppSurface variant="card" padding="none" style={styles.clip}>
          <StickyActionBar includeSafeAreaBottom={false}>
            <View
              style={[styles.stickyRow, { flexDirection: rowDirection, gap: theme.spacing.md }]}
            >
              <View>
                <AppText variant="caption" color="textMuted">
                  {isAr ? 'الإجمالي' : 'Total'}
                </AppText>
                <AppText variant="subheading" color="textPrimary" tabularNums>
                  {formatCurrency(14999, 'EGP', language)}
                </AppText>
              </View>
              <AppButton
                label={isAr ? 'إتمام الشراء' : 'Checkout'}
                variant="primary"
                onPress={() => {}}
                style={styles.flexOne}
              />
            </View>
          </StickyActionBar>
        </AppSurface>
      </PlaygroundGroup>
    </PlaygroundSection>
  );
}

const styles = StyleSheet.create({
  clip: {
    overflow: 'hidden',
  },
  stickyRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  flexOne: {
    flex: 1,
  },
});
