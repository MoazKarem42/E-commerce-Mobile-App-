import { MessageSquare } from 'lucide-react-native';
import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  FlatList,
  type ListRenderItemInfo,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';

import { RatingDisplay } from '@/components/commerce/RatingDisplay';
import { ReviewCard } from '@/components/commerce/ReviewCard';
import { ConfirmationDialog } from '@/components/feedback/ConfirmationDialog';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { ListRowSkeleton } from '@/components/feedback/Skeleton';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { AppButton } from '@/components/ui/AppButton';
import { AppSurface } from '@/components/ui/AppSurface';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { useProductReviewsScreen } from '../hooks/useProductReviewsScreen';
import type { ReviewDto } from '../types';
import { ReviewFormSheet } from './ReviewFormSheet';

const SKELETON_ITEMS = [0, 1, 2, 3];

export function ProductReviewsScreen() {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();
  const { t } = useTranslation();
  const screen = useProductReviewsScreen();

  const headerActionLabel = screen.myReview ? t('reviews.editReview') : t('reviews.writeReview');

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<ReviewDto>) => {
      const own = screen.isOwnReview(item);
      return (
        <ReviewCard
          authorName={screen.getAuthorDisplayName(item)}
          date={screen.formatDate(item.createdAt)}
          rating={item.rating}
          body={item.review}
          editable={own}
          editLabel={t('reviews.edit')}
          deleteLabel={t('reviews.delete')}
          onEdit={own ? () => screen.handlers.openEditSheet(item) : undefined}
          onDelete={own ? () => screen.handlers.handleRequestDelete(item) : undefined}
        />
      );
    },
    [screen, t],
  );

  const renderSummaryHeader = () => (
    <AppSurface variant="card" padding="lg" style={{ marginBottom: theme.spacing.md }}>
      <View
        style={[
          styles.summaryRow,
          {
            flexDirection: rowDirection,
            gap: theme.spacing.md,
          },
        ]}
      >
        <View style={[styles.summaryMeta, { gap: theme.spacing.xxs }]}>
          {screen.productTitle ? (
            <AppText variant="subheading" color="textPrimary" numberOfLines={2}>
              {screen.productTitle}
            </AppText>
          ) : null}
          <AppText variant="bodySmall" color="textSecondary">
            {t('reviews.reviewsCount', { count: screen.totalReviews })}
          </AppText>
        </View>
        <RatingDisplay rating={screen.averageRating} variant="chip" size="md" />
      </View>
    </AppSurface>
  );

  const renderFooter = () => {
    if (!screen.isFetchingNextPage) {
      return null;
    }
    return (
      <View style={[styles.footerLoader, { paddingVertical: theme.spacing.lg }]}>
        <ActivityIndicator color={theme.colors.accent} />
      </View>
    );
  };

  return (
    <ScreenContainer scroll={false} padded={false} backgroundVariant="secondary">
      <ScreenHeader
        variant="stack"
        showBack
        title={t('reviews.title')}
        onBackPress={screen.handlers.handleBack}
        rightSlot={
          screen.productId ? (
            <AppButton
              label={headerActionLabel}
              variant="primary"
              size="sm"
              onPress={screen.handlers.handleHeaderAction}
            />
          ) : undefined
        }
      />

      {screen.isInitialLoading ? (
        <View
          style={{
            paddingHorizontal: theme.spacing.screenPadding,
            paddingTop: theme.spacing.lg,
            gap: theme.spacing.md,
          }}
        >
          {SKELETON_ITEMS.map((index) => (
            <AppSurface key={index} variant="card" padding="sm">
              <ListRowSkeleton showAvatar showTrailing />
            </AppSurface>
          ))}
        </View>
      ) : screen.isError ? (
        <View
          style={{
            paddingHorizontal: theme.spacing.screenPadding,
            paddingTop: theme.spacing.lg,
          }}
        >
          <ErrorState error={screen.error} onRetry={screen.handlers.handleRetry} />
        </View>
      ) : (
        <FlatList
          data={screen.reviews}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          ListHeaderComponent={renderSummaryHeader}
          ListEmptyComponent={
            <EmptyState
              layout="card"
              icon={MessageSquare}
              title={t('reviews.emptyTitle')}
              description={t('reviews.emptyDescription')}
              actionLabel={
                screen.isAuthenticated ? t('reviews.emptyCta') : t('reviews.signInToReview')
              }
              actionVariant="primary"
              onAction={screen.handlers.handleHeaderAction}
            />
          }
          ListFooterComponent={renderFooter}
          ItemSeparatorComponent={() => <View style={{ height: theme.spacing.listGap }} />}
          contentContainerStyle={[
            styles.listContent,
            {
              paddingHorizontal: theme.spacing.screenPadding,
              paddingTop: theme.spacing.lg,
              paddingBottom: theme.spacing.xxxl,
            },
          ]}
          refreshControl={
            <RefreshControl
              refreshing={screen.isRefreshing}
              onRefresh={() => {
                void screen.handlers.handleRefresh();
              }}
              tintColor={theme.colors.accent}
              colors={[theme.colors.accent]}
            />
          }
          onEndReached={screen.handlers.handleLoadMore}
          onEndReachedThreshold={0.4}
          showsVerticalScrollIndicator={false}
        />
      )}

      <ReviewFormSheet
        visible={screen.isSheetVisible}
        isEditing={screen.isEditing}
        isSubmitting={screen.isSubmitting}
        serverError={screen.serverError}
        control={screen.control}
        onClose={screen.handlers.handleCloseSheet}
        onDismissError={screen.handlers.clearServerError}
        onSubmit={screen.handlers.submitForm}
      />

      <ConfirmationDialog
        visible={screen.isDeleteDialogVisible}
        tone="danger"
        title={t('reviews.deleteDialogTitle')}
        description={t('reviews.deleteDialogDescription')}
        confirmLabel={t('reviews.deleteConfirm')}
        cancelLabel={t('common.cancel')}
        loading={screen.isDeleting}
        onConfirm={() => {
          void screen.handlers.handleConfirmDelete();
        }}
        onCancel={screen.handlers.handleCancelDelete}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  listContent: {
    flexGrow: 1,
  },
  summaryRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryMeta: {
    flex: 1,
  },
  footerLoader: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
