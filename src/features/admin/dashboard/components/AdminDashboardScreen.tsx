import {
  FileText,
  FolderTree,
  MessageSquare,
  Newspaper,
  Package,
  Settings,
  ShoppingBag,
  Tag,
  Ticket,
  Users,
} from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { ErrorState } from '@/components/feedback/ErrorState';
import { ListGroup } from '@/components/layout/ListGroup';
import { ListRow } from '@/components/layout/ListRow';
import { SectionHeader } from '@/components/layout/SectionHeader';
import { AppText } from '@/components/ui/AppText';
import { AdminBottomNav, AdminHeader, AdminStatCard } from '@/features/admin/shared';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { formatNumber } from '@/utils/format';

import { useAdminDashboardScreen } from '../hooks/useAdminDashboardScreen';
import { DashboardQuickActions } from './DashboardQuickActions';
import { DashboardRecentOrders } from './DashboardRecentOrders';

function formatCountValue(value: number | null | undefined): string {
  return value === null || value === undefined ? '—' : formatNumber(value, 0);
}

export function AdminDashboardScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const { direction } = useDirection();
  const {
    userName,
    counts,
    isCountsLoading,
    isCountsError,
    countsError,
    recentOrders,
    isOrdersLoading,
    isOrdersError,
    ordersError,
    isFullError,
    fullError,
    isRefreshing,
    handlers,
  } = useAdminDashboardScreen();

  const eyebrow = userName
    ? t('admin.dashboard.eyebrow', { name: userName })
    : t('admin.nav.panelEyebrow');

  const categoriesModuleTrailing =
    counts?.categoriesCount != null && counts?.subCategoriesCount != null
      ? `${formatNumber(counts.categoriesCount, 0)} · ${formatNumber(counts.subCategoriesCount, 0)}`
      : formatCountValue(counts?.categoriesCount);

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background, direction }]}>
      <AdminHeader
        variant="root"
        showStoreButton
        showLanguageToggle
        eyebrow={eyebrow}
        title={t('admin.dashboard.title')}
      />

      <ScrollView
        style={styles.flex}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingHorizontal: theme.spacing.screenPadding,
            paddingTop: theme.spacing.lg,
            paddingBottom: theme.spacing.xxl,
            gap: theme.spacing.section,
          },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handlers.handleRefresh}
            tintColor={theme.colors.accent}
            colors={[theme.colors.accent]}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {isFullError ? (
          <View style={styles.errorContainer}>
            <ErrorState
              error={fullError}
              title={t('admin.errors.loadFailed')}
              onRetry={handlers.handleRefresh}
              retryLabel={t('admin.common.retry')}
            />
          </View>
        ) : (
          <>
            <View style={{ gap: theme.spacing.md }}>
              <SectionHeader title={t('admin.dashboard.kpisTitle')} size="md" />

              {isCountsError && !counts ? (
                <ErrorState error={countsError} onRetry={handlers.retryCounts} compact />
              ) : (
                <View style={{ gap: theme.spacing.md }}>
                  <View style={[styles.kpiRow, { gap: theme.spacing.md }]}>
                    <View style={styles.kpiCell}>
                      <AdminStatCard
                        label={t('admin.dashboard.stats.products')}
                        value={formatCountValue(counts?.productsCount)}
                        icon={Package}
                        sublabel={t('admin.dashboard.stats.productsHint')}
                        loading={isCountsLoading}
                        onPress={handlers.openProducts}
                      />
                    </View>
                    <View style={styles.kpiCell}>
                      <AdminStatCard
                        label={t('admin.dashboard.stats.categories')}
                        value={formatCountValue(counts?.categoriesCount)}
                        icon={FolderTree}
                        sublabel={t('admin.dashboard.stats.categoriesHint')}
                        loading={isCountsLoading}
                        onPress={handlers.openCategories}
                      />
                    </View>
                  </View>

                  <View style={[styles.kpiRow, { gap: theme.spacing.md }]}>
                    <View style={styles.kpiCell}>
                      <AdminStatCard
                        label={t('admin.dashboard.stats.brands')}
                        value={formatCountValue(counts?.brandsCount)}
                        icon={Tag}
                        sublabel={t('admin.dashboard.stats.brandsHint')}
                        loading={isCountsLoading}
                        onPress={handlers.openBrands}
                      />
                    </View>
                    <View style={styles.kpiCell}>
                      <AdminStatCard
                        label={t('admin.dashboard.stats.orders')}
                        value={formatCountValue(counts?.ordersCount)}
                        icon={ShoppingBag}
                        sublabel={t('admin.dashboard.stats.ordersHint')}
                        loading={isCountsLoading}
                        onPress={handlers.openOrders}
                      />
                    </View>
                  </View>
                </View>
              )}
            </View>

            <DashboardQuickActions
              onAddProduct={handlers.openAddProduct}
              onAddCategory={handlers.openAddCategory}
              onAddBrand={handlers.openAddBrand}
              onManageProducts={handlers.openProducts}
            />

            <View style={{ gap: theme.spacing.md }}>
              <SectionHeader title={t('admin.dashboard.modules.title')} size="md" />
              <ListGroup>
                <ListRow
                  title={t('admin.nav.products')}
                  subtitle={t('admin.dashboard.modules.productsDesc')}
                  leadingIcon={Package}
                  trailing={
                    <AppText variant="bodySmall" color="textMuted" tabularNums>
                      {formatCountValue(counts?.productsCount)}
                    </AppText>
                  }
                  onPress={handlers.openProducts}
                />
                <ListRow
                  title={t('admin.nav.categories')}
                  subtitle={t('admin.dashboard.modules.categoriesDesc')}
                  leadingIcon={FolderTree}
                  trailing={
                    <AppText variant="bodySmall" color="textMuted" tabularNums>
                      {categoriesModuleTrailing}
                    </AppText>
                  }
                  onPress={handlers.openCategories}
                />
                <ListRow
                  title={t('admin.nav.brands')}
                  subtitle={t('admin.dashboard.modules.brandsDesc')}
                  leadingIcon={Tag}
                  trailing={
                    <AppText variant="bodySmall" color="textMuted" tabularNums>
                      {formatCountValue(counts?.brandsCount)}
                    </AppText>
                  }
                  onPress={handlers.openBrands}
                />
              </ListGroup>
            </View>

            <View style={{ gap: theme.spacing.md }}>
              <SectionHeader title={t('admin.dashboard.modules.commerceTitle')} size="md" />
              <ListGroup>
                <ListRow
                  title={t('admin.nav.orders')}
                  subtitle={t('admin.dashboard.modules.ordersDesc')}
                  leadingIcon={ShoppingBag}
                  trailing={
                    <AppText variant="bodySmall" color="textMuted" tabularNums>
                      {formatCountValue(counts?.ordersCount)}
                    </AppText>
                  }
                  onPress={handlers.openOrders}
                />
                <ListRow
                  title={t('admin.nav.coupons')}
                  subtitle={t('admin.dashboard.modules.couponsDesc')}
                  leadingIcon={Ticket}
                  onPress={handlers.openCoupons}
                />
                <ListRow
                  title={t('admin.nav.customers')}
                  subtitle={t('admin.dashboard.modules.customersDesc')}
                  leadingIcon={Users}
                  trailing={
                    <AppText variant="bodySmall" color="textMuted" tabularNums>
                      {formatCountValue(counts?.customersCount)}
                    </AppText>
                  }
                  onPress={handlers.openCustomers}
                />
                <ListRow
                  title={t('admin.nav.reviews')}
                  subtitle={t('admin.dashboard.modules.reviewsDesc')}
                  leadingIcon={MessageSquare}
                  trailing={
                    <AppText variant="bodySmall" color="textMuted" tabularNums>
                      {formatCountValue(counts?.reviewsCount)}
                    </AppText>
                  }
                  onPress={handlers.openReviews}
                />
              </ListGroup>
            </View>

            <View style={{ gap: theme.spacing.md }}>
              <SectionHeader
                title={t('admin.dashboard.modules.contentAndSettingsTitle')}
                size="md"
              />
              <ListGroup>
                <ListRow
                  title={t('admin.nav.blogs')}
                  subtitle={t('admin.dashboard.modules.blogsDesc')}
                  leadingIcon={Newspaper}
                  trailing={
                    <AppText variant="bodySmall" color="textMuted" tabularNums>
                      {formatCountValue(counts?.blogsCount)}
                    </AppText>
                  }
                  onPress={handlers.openBlogs}
                />
                <ListRow
                  title={t('admin.nav.content')}
                  subtitle={t('admin.dashboard.modules.contentDesc')}
                  leadingIcon={FileText}
                  trailing={
                    counts?.contactsCount != null ? (
                      <AppText variant="bodySmall" color="textMuted" tabularNums>
                        {formatCountValue(counts.contactsCount)}
                      </AppText>
                    ) : undefined
                  }
                  onPress={handlers.openContent}
                />
                <ListRow
                  title={t('admin.nav.settings')}
                  subtitle={t('admin.dashboard.modules.settingsDesc')}
                  leadingIcon={Settings}
                  onPress={handlers.openSettings}
                />
              </ListGroup>
            </View>

            <DashboardRecentOrders
              orders={recentOrders}
              isLoading={isOrdersLoading}
              isError={isOrdersError}
              error={ordersError}
              onRetry={handlers.retryOrders}
              onOrderPress={handlers.openOrderDetail}
              onViewAll={handlers.openOrders}
            />
          </>
        )}
      </ScrollView>

      <AdminBottomNav activeTab="overview" />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  kpiRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  kpiCell: {
    flex: 1,
  },
});
