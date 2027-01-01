import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { RatingDisplay } from '@/components/commerce/RatingDisplay';
import { AppBottomSheet } from '@/components/feedback/AppBottomSheet';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Skeleton } from '@/components/feedback/Skeleton';
import { AppAvatar } from '@/components/ui/AppAvatar';
import { AppBadge } from '@/components/ui/AppBadge';
import { AppButton } from '@/components/ui/AppButton';
import { AppDivider } from '@/components/ui/AppDivider';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

import { formatReviewShortProductId, useAdminReviewDetailQuery } from '../hooks';
import type { ReviewDto } from '../types';

export interface AdminReviewDetailSheetProps {
  reviewId: string | null;
  onClose: () => void;
  isOwnReview: (review: ReviewDto) => boolean;
  getAuthorName: (review: ReviewDto) => string;
  getProductLabel: (productId: string | undefined) => string;
  getProductTitle: (productId: string | undefined) => string | undefined;
  formatDate: (isoDate: string | undefined) => string;
  onDelete: (review: ReviewDto) => void;
  isDeleting?: boolean;
}

function DetailSheetSkeleton() {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={{ gap: theme.spacing.md }}
    >
      <View style={[styles.skeletonRow, { flexDirection: rowDirection }]}>
        <Skeleton width="28%" height={theme.spacing.md} radius="xs" />
        <Skeleton
          width={theme.spacing.xxxl + theme.spacing.lg}
          height={theme.spacing.xl + theme.spacing.xs}
          radius="control"
        />
      </View>
      <AppDivider />
      <View style={{ gap: theme.spacing.xs }}>
        <Skeleton width="24%" height={theme.spacing.md - theme.spacing.xxs} radius="xs" />
        <View style={[styles.authorRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
          <Skeleton
            width={theme.sizing.avatarSize.sm}
            height={theme.sizing.avatarSize.sm}
            radius="full"
          />
          <Skeleton width="48%" height={theme.spacing.md} radius="xs" />
        </View>
      </View>
      <View style={{ gap: theme.spacing.xs }}>
        <Skeleton width="24%" height={theme.spacing.md - theme.spacing.xxs} radius="xs" />
        <Skeleton width="66%" height={theme.spacing.md} radius="xs" />
      </View>
      <View style={{ gap: theme.spacing.xs }}>
        <Skeleton width="20%" height={theme.spacing.md - theme.spacing.xxs} radius="xs" />
        <Skeleton width="38%" height={theme.spacing.md} radius="xs" />
      </View>
      <AppDivider />
      <View style={{ gap: theme.spacing.xs }}>
        <Skeleton width="28%" height={theme.spacing.md - theme.spacing.xxs} radius="xs" />
        <Skeleton width="100%" height={theme.spacing.md} radius="xs" />
        <Skeleton width="92%" height={theme.spacing.md} radius="xs" />
        <Skeleton width="72%" height={theme.spacing.md} radius="xs" />
      </View>
    </View>
  );
}

export function AdminReviewDetailSheet({
  reviewId,
  onClose,
  isOwnReview,
  getAuthorName,
  getProductLabel,
  getProductTitle,
  formatDate,
  onDelete,
  isDeleting = false,
}: AdminReviewDetailSheetProps) {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();
  const { t } = useTranslation();

  const visible = reviewId !== null;
  const detailQuery = useAdminReviewDetailQuery(reviewId ?? undefined);
  const review = detailQuery.data;
  const owned = review ? isOwnReview(review) : false;

  const productTitle = review ? getProductTitle(review.product) : undefined;
  const shortProductId = review ? formatReviewShortProductId(review.product) : '';

  const footer =
    review && owned ? (
      <AppButton
        label={t('admin.common.delete')}
        variant="destructive"
        size="md"
        fullWidth
        disabled={isDeleting}
        onPress={() => onDelete(review)}
      />
    ) : undefined;

  return (
    <AppBottomSheet
      visible={visible}
      onClose={onClose}
      title={t('admin.reviews.detailTitle')}
      footer={footer}
    >
      {detailQuery.isLoading ? (
        <DetailSheetSkeleton />
      ) : detailQuery.isError && !review ? (
        <ErrorState
          error={detailQuery.error}
          title={t('admin.errors.loadFailed')}
          retryLabel={t('admin.common.retry')}
          onRetry={() => {
            void detailQuery.refetch();
          }}
        />
      ) : review ? (
        <View style={{ gap: theme.spacing.md }}>
          <View style={[styles.ratingRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
            <AppText variant="label" color="textSecondary">
              {t('admin.reviews.detail.rating')}
            </AppText>
            <RatingDisplay rating={review.rating} variant="chip" size="md" />
          </View>

          <AppDivider />

          <View style={{ gap: theme.spacing.xs }}>
            <AppText variant="caption" color="textMuted">
              {t('admin.reviews.detail.author')}
            </AppText>
            <View
              style={[styles.authorRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}
            >
              <AppAvatar name={getAuthorName(review)} size="sm" />
              <AppText
                variant="body"
                color="textPrimary"
                weight="semibold"
                style={styles.authorName}
              >
                {getAuthorName(review)}
              </AppText>
              {owned ? (
                <AppBadge
                  label={t('admin.reviews.card.ownReviewBadge')}
                  tone="brandSubtle"
                  size="sm"
                />
              ) : null}
            </View>
          </View>

          <View style={{ gap: theme.spacing.xxs }}>
            <AppText variant="caption" color="textMuted">
              {t('admin.reviews.detail.product')}
            </AppText>
            <AppText variant="body" color="textPrimary">
              {getProductLabel(review.product)}
            </AppText>
            {productTitle && shortProductId ? (
              <AppText variant="caption" color="textSecondary" tabularNums>
                {t('admin.reviews.card.productPrefix', { id: shortProductId })}
              </AppText>
            ) : null}
          </View>

          <View style={{ gap: theme.spacing.xxs }}>
            <AppText variant="caption" color="textMuted">
              {t('admin.reviews.detail.date')}
            </AppText>
            <AppText variant="body" color="textPrimary" tabularNums>
              {formatDate(review.createdAt)}
            </AppText>
          </View>

          <AppDivider />

          <View style={{ gap: theme.spacing.xs }}>
            <AppText variant="caption" color="textMuted">
              {t('admin.reviews.detail.comment')}
            </AppText>
            <AppText variant="body" color="textPrimary">
              {review.review}
            </AppText>
          </View>
        </View>
      ) : null}
    </AppBottomSheet>
  );
}

const styles = StyleSheet.create({
  skeletonRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  ratingRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  authorRow: {
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  authorName: {
    flexShrink: 1,
  },
});
