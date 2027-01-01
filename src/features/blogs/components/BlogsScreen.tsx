import { FlashList } from '@shopify/flash-list';
import { BookOpen } from 'lucide-react-native';
import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator';
import { SearchInput } from '@/components/forms/SearchInput';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { AppText } from '@/components/ui/AppText';
import { FilterChip } from '@/components/ui/FilterChip';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { BLOGS_LAYOUT, BLOGS_PAGINATION } from '../constants';
import { useBlogsScreen } from '../hooks/useBlogsScreen';
import type { BlogDto } from '../types';
import { BlogArticleCard } from './BlogArticleCard';
import { BlogsSkeleton } from './BlogsSkeleton';

export function BlogsScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const {
    searchInput,
    articles,
    categoryChips,
    hasActiveFilters,
    isInitialLoading,
    isRefreshing,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    isErrorState,
    error,
    errorMessage,
    formatDate,
    handlers,
  } = useBlogsScreen();

  const keyExtractor = useCallback((item: BlogDto) => item._id, []);

  const renderArticle = useCallback(
    ({ item }: { item: BlogDto }) => (
      <View style={{ paddingBottom: theme.spacing.listGap }}>
        <BlogArticleCard
          title={item.title}
          category={item.category}
          excerpt={item.description}
          authorName={item.author?.name ?? ''}
          formattedDate={formatDate(item.createdAt)}
          imageUri={item.image}
          onPress={() => handlers.handleArticlePress(item)}
        />
      </View>
    ),
    [formatDate, handlers, theme.spacing.listGap],
  );

  const renderFooter = useCallback(() => {
    if (isFetchingNextPage) {
      return (
        <View style={[styles.footerContainer, { paddingVertical: theme.spacing.lg }]}>
          <LoadingIndicator size="sm" label={t('blogs.loadingMore')} />
        </View>
      );
    }

    if (!hasNextPage && articles.length > 0) {
      return (
        <View style={[styles.footerContainer, { paddingVertical: theme.spacing.lg }]}>
          <AppText variant="caption" color="textMuted" align="center">
            {t('blogs.endOfList')}
          </AppText>
        </View>
      );
    }

    return null;
  }, [articles.length, hasNextPage, isFetchingNextPage, t, theme.spacing.lg]);

  const renderEmpty = useCallback(
    () => (
      <View style={{ paddingTop: theme.spacing.xl }}>
        <EmptyState
          icon={BookOpen}
          title={hasActiveFilters ? t('blogs.emptySearchTitle') : t('blogs.emptyTitle')}
          description={hasActiveFilters ? t('blogs.emptySearchSubtitle') : t('blogs.emptySubtitle')}
          actionLabel={hasActiveFilters ? t('blogs.clearFilters') : undefined}
          onAction={hasActiveFilters ? handlers.handleClearFilters : undefined}
        />
      </View>
    ),
    [handlers.handleClearFilters, hasActiveFilters, t, theme.spacing.xl],
  );

  const handleRefresh = useCallback(() => {
    void handlers.handleRefresh();
  }, [handlers]);

  return (
    <ScreenContainer
      scroll={false}
      padded={false}
      backgroundVariant="primary"
      edges={['top', 'bottom', 'left', 'right']}
    >
      <ScreenHeader
        variant="stack"
        showBack
        title={t('blogs.title')}
        onBackPress={handlers.handleBack}
      />

      <View
        style={{
          paddingTop: theme.spacing.md,
          paddingBottom: theme.spacing.sm,
          gap: theme.spacing.sm,
        }}
      >
        <View style={{ paddingHorizontal: theme.spacing.screenPadding }}>
          <SearchInput
            value={searchInput}
            onChangeText={handlers.handleSearchChange}
            onClear={handlers.handleClearSearch}
            placeholder={t('blogs.searchPlaceholder')}
            clearAccessibilityLabel={t('components.clearSearch')}
            loading={isFetching && !isInitialLoading && !isRefreshing && !isFetchingNextPage}
          />
        </View>

        {categoryChips.length > 1 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: theme.spacing.screenPadding,
              gap: theme.spacing.sm,
              paddingVertical: theme.spacing.xxs,
            }}
          >
            {categoryChips.map((chip) => (
              <FilterChip
                key={chip.key}
                label={chip.label}
                selected={chip.selected}
                onPress={() => handlers.handleSelectCategory(chip.value)}
                style={styles.filterChip}
              />
            ))}
          </ScrollView>
        ) : null}
      </View>

      {isInitialLoading ? (
        <View style={styles.flexOne}>
          <BlogsSkeleton />
        </View>
      ) : isErrorState ? (
        <View
          style={[
            styles.flexOne,
            {
              paddingHorizontal: theme.spacing.screenPadding,
              paddingTop: theme.spacing.xl,
            },
          ]}
        >
          <ErrorState
            error={error}
            title={t('blogs.errorTitle')}
            description={errorMessage}
            retryLabel={t('blogs.retry')}
            onRetry={handlers.handleRetry}
          />
        </View>
      ) : (
        <FlashList
          data={articles}
          keyExtractor={keyExtractor}
          renderItem={renderArticle}
          ListFooterComponent={renderFooter}
          ListEmptyComponent={renderEmpty}
          contentContainerStyle={{
            paddingHorizontal: theme.spacing.screenPadding,
            paddingTop: theme.spacing.sm,
            paddingBottom: theme.spacing.xxxl,
          }}
          onEndReached={handlers.handleLoadMore}
          onEndReachedThreshold={BLOGS_PAGINATION.END_REACHED_THRESHOLD}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={theme.colors.accentBrand}
              colors={[theme.colors.accentBrand]}
            />
          }
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flexOne: {
    flex: 1,
  },
  filterChip: {
    minHeight: BLOGS_LAYOUT.FILTER_CHIP_MIN_HEIGHT,
  },
  footerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
