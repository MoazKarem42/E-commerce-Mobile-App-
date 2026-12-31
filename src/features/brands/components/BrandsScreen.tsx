import { FlashList, type ListRenderItemInfo } from '@shopify/flash-list';
import { Award, Search } from 'lucide-react-native';
import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrandCard } from '@/components/commerce/BrandCard';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator';
import { SearchInput } from '@/components/forms/SearchInput';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { AppText } from '@/components/ui/AppText';
import { DEFAULT_END_REACHED_THRESHOLD } from '@/constants/pagination';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { useBrandsScreen } from '../hooks';
import type { BrandDto } from '../types';
import { BrandsSkeleton } from './BrandsSkeleton';

const NUM_COLUMNS = 3;

export function BrandsScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const {
    brands,
    searchQuery,
    isSearching,
    isInitialLoading,
    isErrorState,
    isRefreshing,
    isSearchUpdating,
    isFetchingNextPage,
    hasNextPage,
    error,
    handlers,
  } = useBrandsScreen();

  const halfGap = theme.spacing.sm / 2;

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<BrandDto>) => (
      <View
        style={[
          styles.itemCell,
          {
            paddingHorizontal: halfGap,
            paddingBottom: theme.spacing.sm,
          },
        ]}
      >
        <BrandCard
          variant="icon"
          name={item.name}
          imageSource={item.image ? { uri: item.image } : undefined}
          onPress={() => handlers.handleBrandPress(item)}
          style={styles.cardFill}
        />
      </View>
    ),
    [halfGap, handlers, theme.spacing.sm],
  );

  const keyExtractor = useCallback((item: BrandDto) => item._id, []);

  const renderFooter = useCallback(() => {
    if (isFetchingNextPage) {
      return (
        <View style={[styles.footer, { paddingVertical: theme.spacing.lg }]}>
          <LoadingIndicator size="sm" label={t('brands.loadingMore')} />
        </View>
      );
    }

    if (!hasNextPage && brands.length > 0) {
      return (
        <View style={[styles.footer, { paddingVertical: theme.spacing.lg }]}>
          <AppText variant="caption" color="textMuted" align="center">
            {t('brands.endOfList')}
          </AppText>
        </View>
      );
    }

    return null;
  }, [brands.length, hasNextPage, isFetchingNextPage, t, theme.spacing.lg]);

  const renderEmpty = useCallback(() => {
    if (isSearching) {
      return (
        <EmptyState
          icon={Search}
          title={t('brands.emptySearchTitle')}
          description={t('brands.emptySearchSubtitle')}
          actionLabel={t('brands.clearSearch')}
          onAction={handlers.handleClearSearch}
        />
      );
    }

    return (
      <EmptyState
        icon={Award}
        title={t('brands.emptyTitle')}
        description={t('brands.emptySubtitle')}
      />
    );
  }, [handlers.handleClearSearch, isSearching, t]);

  const handleRefresh = useCallback(() => {
    void handlers.handleRefresh();
  }, [handlers]);

  return (
    <ScreenContainer
      scroll={false}
      padded={false}
      backgroundVariant="secondary"
      edges={['top', 'left', 'right']}
    >
      <ScreenHeader
        variant="stack"
        title={t('brands.title')}
        showBack
        onBackPress={handlers.handleBack}
      />

      <View
        style={[
          styles.searchWrapper,
          {
            paddingHorizontal: theme.spacing.screenPadding,
            paddingTop: theme.spacing.md,
            paddingBottom: theme.spacing.md,
          },
        ]}
      >
        <SearchInput
          value={searchQuery}
          onChangeText={handlers.handleSearchChange}
          onClear={handlers.handleClearSearch}
          placeholder={t('brands.searchPlaceholder')}
          clearAccessibilityLabel={t('brands.clearSearch')}
          loading={isSearchUpdating}
        />
      </View>

      {isInitialLoading ? (
        <View
          style={[
            styles.stateContainer,
            {
              paddingHorizontal: theme.spacing.screenPadding,
            },
          ]}
        >
          <BrandsSkeleton count={12} />
        </View>
      ) : isErrorState ? (
        <View
          style={[
            styles.stateContainer,
            {
              paddingHorizontal: theme.spacing.screenPadding,
            },
          ]}
        >
          <ErrorState error={error} title={t('brands.errorTitle')} onRetry={handlers.handleRetry} />
        </View>
      ) : (
        <FlashList
          data={brands}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          numColumns={NUM_COLUMNS}
          onEndReached={handlers.handleEndReached}
          onEndReachedThreshold={DEFAULT_END_REACHED_THRESHOLD}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: theme.spacing.screenPadding - halfGap,
            paddingBottom: theme.spacing.xxl + insets.bottom,
          }}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={theme.colors.accentBrand}
              colors={[theme.colors.accentBrand]}
            />
          }
          ListEmptyComponent={renderEmpty}
          ListFooterComponent={renderFooter}
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  searchWrapper: {
    width: '100%',
  },
  stateContainer: {
    flex: 1,
    width: '100%',
  },
  itemCell: {
    flex: 1,
  },
  cardFill: {
    width: '100%',
  },
  footer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
