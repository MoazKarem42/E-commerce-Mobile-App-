import { Quote } from 'lucide-react-native';
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { RatingDisplay } from '@/components/commerce/RatingDisplay';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Skeleton } from '@/components/feedback/Skeleton';
import { SectionHeader } from '@/components/layout/SectionHeader';
import { AppAvatar } from '@/components/ui/AppAvatar';
import { AppSurface } from '@/components/ui/AppSurface';
import { AppText } from '@/components/ui/AppText';
import type { ReviewDto } from '@/features/reviews';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

import { HOME_LAYOUT } from '../constants';

const REVIEW_SHIMMER_INDICES = [0, 1];
const QUOTE_BADGE_SIZE = 28;

export interface HomeReviewsSectionProps {
  title: string;
  reviews: readonly ReviewDto[];
  isPending: boolean;
  isError: boolean;
  error?: unknown;
  onRetry: () => void;
  retryLabel: string;
  errorTitle: string;
  getAuthorName: (user: ReviewDto['user']) => string;
  formatDate: (isoDate: string) => string;
  onReviewProductPress: (productId: string) => void;
}

export function HomeReviewsSection({
  title,
  reviews,
  isPending,
  isError,
  error,
  onRetry,
  retryLabel,
  errorTitle,
  getAuthorName,
  formatDate,
  onReviewProductPress,
}: HomeReviewsSectionProps) {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();

  if (!isPending && !isError && reviews.length === 0) {
    return null;
  }

  const sectionPaddingStyle = { paddingHorizontal: theme.spacing.screenPadding };
  const horizontalListStyle = {
    paddingHorizontal: theme.spacing.screenPadding,
    gap: theme.spacing.md,
  };

  return (
    <View style={{ gap: theme.spacing.md }}>
      <SectionHeader size="lg" title={title} style={sectionPaddingStyle} />

      {isPending ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={horizontalListStyle}
          decelerationRate="fast"
        >
          {REVIEW_SHIMMER_INDICES.map((item) => (
            <AppSurface
              key={item}
              variant="card"
              radius="card"
              padding="lg"
              bordered
              style={[styles.reviewCard, { gap: theme.spacing.md }]}
            >
              <View style={[styles.topRow, { flexDirection: rowDirection }]}>
                <Skeleton width={QUOTE_BADGE_SIZE} height={QUOTE_BADGE_SIZE} radius="control" />
                <Skeleton width={48} height={16} radius="xs" />
              </View>
              <View style={{ gap: theme.spacing.xs }}>
                <Skeleton width="100%" height={14} radius="xs" />
                <Skeleton width="92%" height={14} radius="xs" />
                <Skeleton width="68%" height={14} radius="xs" />
              </View>
              <View
                style={[styles.footerRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}
              >
                <Skeleton
                  width={theme.sizing.avatarSize.sm}
                  height={theme.sizing.avatarSize.sm}
                  circle
                />
                <View style={[styles.authorMeta, { gap: theme.spacing.xxs }]}>
                  <Skeleton width="55%" height={12} radius="xs" />
                  <Skeleton width="38%" height={10} radius="xs" />
                </View>
              </View>
            </AppSurface>
          ))}
        </ScrollView>
      ) : isError ? (
        <View style={sectionPaddingStyle}>
          <ErrorState
            compact
            error={error}
            title={errorTitle}
            onRetry={onRetry}
            retryLabel={retryLabel}
          />
        </View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={horizontalListStyle}
          decelerationRate="fast"
        >
          {reviews.map((review) => {
            const authorName = getAuthorName(review.user);
            const productId = typeof review.product === 'string' ? review.product.trim() : '';
            const formattedDate = review.createdAt ? formatDate(review.createdAt) : '';

            return (
              <AppSurface
                key={review._id}
                variant="card"
                radius="card"
                padding="lg"
                bordered
                onPress={productId ? () => onReviewProductPress(productId) : undefined}
                accessibilityLabel={`${authorName}: ${review.review}`}
                style={[styles.reviewCard, { gap: theme.spacing.md }]}
              >
                <View style={[styles.topRow, { flexDirection: rowDirection }]}>
                  <View
                    style={[
                      styles.quoteBadge,
                      {
                        width: QUOTE_BADGE_SIZE,
                        height: QUOTE_BADGE_SIZE,
                        borderRadius: theme.radius.control,
                        backgroundColor: theme.colors.accentSoft,
                      },
                    ]}
                  >
                    <Quote
                      size={theme.sizing.iconSize.xs}
                      color={theme.colors.accentText}
                      strokeWidth={2}
                    />
                  </View>
                  <RatingDisplay rating={review.rating} size="sm" />
                </View>

                <AppText
                  variant="body"
                  color="textSecondary"
                  numberOfLines={3}
                  style={styles.reviewBody}
                >
                  {review.review}
                </AppText>

                <View
                  style={[styles.footerRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}
                >
                  <AppAvatar name={authorName} size="sm" />
                  <View style={[styles.authorMeta, { gap: theme.spacing.xxs }]}>
                    <AppText
                      variant="bodySmall"
                      color="textPrimary"
                      weight="semibold"
                      numberOfLines={1}
                    >
                      {authorName}
                    </AppText>
                    {formattedDate ? (
                      <AppText variant="caption" color="textMuted" numberOfLines={1}>
                        {formattedDate}
                      </AppText>
                    ) : null}
                  </View>
                </View>
              </AppSurface>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  reviewCard: {
    width: HOME_LAYOUT.REVIEW_CARD_WIDTH,
    justifyContent: 'space-between',
  },
  topRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  quoteBadge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewBody: {
    flex: 1,
  },
  footerRow: {
    alignItems: 'center',
  },
  authorMeta: {
    flex: 1,
  },
});
