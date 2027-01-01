import { FlashList, type ListRenderItemInfo } from '@shopify/flash-list';
import { Search, Users } from 'lucide-react-native';
import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator';
import { SearchInput } from '@/components/forms/SearchInput';
import { AppBadge } from '@/components/ui/AppBadge';
import { DEFAULT_END_REACHED_THRESHOLD } from '@/constants/pagination';
import { AdminHeader } from '@/features/admin/shared';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { useAdminCustomersScreen } from '../hooks';
import type { AuthUser } from '../types';
import { AdminCustomerRow } from './AdminCustomerRow';
import { AdminCustomersSkeleton } from './AdminCustomersSkeleton';

export function AdminCustomersScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const {
    customers,
    totalCount,
    searchQuery,
    isSearching,
    isInitialLoading,
    isErrorState,
    isRefreshing,
    isSearchUpdating,
    isFetchingNextPage,
    error,
    handlers,
  } = useAdminCustomersScreen();

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<AuthUser>) => (
      <View style={{ paddingBottom: theme.spacing.sm }}>
        <AdminCustomerRow customer={item} onViewDetails={handlers.onViewCustomer} />
      </View>
    ),
    [handlers.onViewCustomer, theme.spacing.sm],
  );

  const keyExtractor = useCallback((item: AuthUser) => item._id, []);

  const renderEmpty = useCallback(() => {
    if (isSearching) {
      return (
        <EmptyState
          icon={Search}
          title={t('admin.customers.noResultsTitle')}
          description={t('admin.customers.noResultsSubtitle')}
          actionLabel={t('common.clear')}
          onAction={handlers.onClearSearch}
        />
      );
    }

    return (
      <EmptyState
        icon={Users}
        tone="brand"
        title={t('admin.customers.emptyTitle')}
        description={t('admin.customers.emptySubtitle')}
      />
    );
  }, [handlers.onClearSearch, isSearching, t]);

  const renderFooter = useCallback(() => {
    if (!isFetchingNextPage) {
      return null;
    }

    return (
      <View style={[styles.footer, { paddingVertical: theme.spacing.lg }]}>
        <LoadingIndicator size="sm" label={t('admin.common.loadingMore')} />
      </View>
    );
  }, [isFetchingNextPage, t, theme.spacing.lg]);

  const countBadge =
    totalCount !== undefined ? (
      <AppBadge label={String(totalCount)} tone="neutral" size="sm" shape="pill" />
    ) : undefined;

  return (
    <ScreenContainer
      scroll={false}
      padded={false}
      backgroundVariant="primary"
      edges={['bottom', 'left', 'right']}
    >
      <AdminHeader
        variant="subpage"
        eyebrow={t('admin.nav.managementEyebrow')}
        title={t('admin.customers.title')}
        onBackPress={handlers.onBack}
        rightSlot={countBadge}
      />

      <View
        style={[
          styles.searchContainer,
          {
            paddingHorizontal: theme.spacing.screenPadding,
            paddingTop: theme.spacing.md,
            paddingBottom: theme.spacing.md,
          },
        ]}
      >
        <SearchInput
          value={searchQuery}
          onChangeText={handlers.onSearchChange}
          onClear={handlers.onClearSearch}
          placeholder={t('admin.customers.searchPlaceholder')}
          clearAccessibilityLabel={t('common.clear')}
          loading={isSearchUpdating}
        />
      </View>

      <View style={styles.content}>
        {isInitialLoading ? (
          <View style={{ paddingHorizontal: theme.spacing.screenPadding }}>
            <AdminCustomersSkeleton count={5} />
          </View>
        ) : isErrorState ? (
          <View style={{ paddingHorizontal: theme.spacing.screenPadding }}>
            <ErrorState
              error={error}
              title={t('admin.errors.loadFailed')}
              retryLabel={t('admin.common.retry')}
              onRetry={handlers.onRetry}
            />
          </View>
        ) : (
          <FlashList
            data={customers}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            onEndReached={handlers.onEndReached}
            onEndReachedThreshold={DEFAULT_END_REACHED_THRESHOLD}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: theme.spacing.screenPadding,
              paddingBottom: theme.spacing.xl,
            }}
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={handlers.onRefresh}
                tintColor={theme.colors.accentBrand}
                colors={[theme.colors.accentBrand]}
              />
            }
            ListEmptyComponent={renderEmpty}
            ListFooterComponent={renderFooter}
          />
        )}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  searchContainer: {
    width: '100%',
  },
  content: {
    flex: 1,
    width: '100%',
  },
  footer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
