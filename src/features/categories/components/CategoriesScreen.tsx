import { FlashList, type ListRenderItemInfo } from '@shopify/flash-list';
import { Grid2x2, Search } from 'lucide-react-native';
import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CategoryCard } from '@/components/commerce/CategoryCard';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator';
import { SearchInput } from '@/components/forms/SearchInput';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { AppText } from '@/components/ui/AppText';
import { DEFAULT_END_REACHED_THRESHOLD } from '@/constants/pagination';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { resolveCategoryIcon } from '../constants';
import { useCategoriesScreen } from '../hooks';
import type { CategoryDto } from '../types';
import { CategoriesSkeleton } from './CategoriesSkeleton';

const NUM_COLUMNS = 2;

export function CategoriesScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const {
    categories,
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
  } = useCategoriesScreen();

  const halfGap = theme.spacing.md / 2;

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<CategoryDto>) => (
      <View
        style={[
          styles.itemCell,
          {
            paddingHorizontal: halfGap,
            paddingBottom: theme.spacing.md,
          },
        ]}
      >
        <CategoryCard
          variant="tile"
          title={item.name}
          icon={resolveCategoryIcon(item.slug || item.name)}
          imageSource={item.image ? { uri: item.image } : undefined}
          onPress={() => handlers.handleCategoryPress(item)}
          style={styles.cardFill}
        />
      </View>
    ),
    [halfGap, handlers, theme.spacing.md],
  );

  const keyExtractor = useCallback((item: CategoryDto) => item._id, []);

  const renderFooter = useCallback(() => {
    if (isFetchingNextPage) {
      return (
        <View style={[styles.footer, { paddingVertical: theme.spacing.lg }]}>
          <LoadingIndicator size="sm" label={t('categories.loadingMore')} />
        </View>
      );
    }

    if (!hasNextPage && categories.length > 0) {
      return (
        <View style={[styles.footer, { paddingVertical: theme.spacing.lg }]}>
          <AppText variant="caption" color="textMuted" align="center">
            {t('categories.endOfList')}
          </AppText>
        </View>
      );
    }

    return null;
  }, [categories.length, hasNextPage, isFetchingNextPage, t, theme.spacing.lg]);

  const renderEmpty = useCallback(() => {
    if (isSearching) {
      return (
        <EmptyState
          icon={Search}
          title={t('categories.emptySearchTitle')}
          description={t('categories.emptySearchSubtitle')}
          actionLabel={t('categories.clearSearch')}
          onAction={handlers.handleClearSearch}
        />
      );
    }

    return (
      <EmptyState
        icon={Grid2x2}
        title={t('categories.emptyTitle')}
        description={t('categories.emptySubtitle')}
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
        title={t('categories.allTitle')}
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
          placeholder={t('categories.searchPlaceholder')}
          clearAccessibilityLabel={t('categories.clearSearch')}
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
          <CategoriesSkeleton count={8} />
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
          <ErrorState
            error={error}
            title={t('categories.errorTitle')}
            onRetry={handlers.handleRetry}
          />
        </View>
      ) : (
        <FlashList
          data={categories}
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
