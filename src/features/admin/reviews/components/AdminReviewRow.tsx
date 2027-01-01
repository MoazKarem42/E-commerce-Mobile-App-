import { Package } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { RatingDisplay } from '@/components/commerce/RatingDisplay';
import { AppAvatar } from '@/components/ui/AppAvatar';
import { AppBadge } from '@/components/ui/AppBadge';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppDivider } from '@/components/ui/AppDivider';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

import { ADMIN_REVIEWS_UI } from '../constants';
import type { ReviewDto } from '../types';

export interface AdminReviewRowProps {
  review: ReviewDto;
  authorName: string;
  productLabel: string;
  formattedDate: string;
  isOwnReview: boolean;
  onViewDetails: (review: ReviewDto) => void;
  onDelete: (review: ReviewDto) => void;
  disabled?: boolean;
}

export function AdminReviewRow({
  review,
  authorName,
  productLabel,
  formattedDate,
  isOwnReview,
  onViewDetails,
  onDelete,
  disabled = false,
}: AdminReviewRowProps) {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();
  const { t } = useTranslation();

  return (
    <AppCard variant="surface" padding="md" bordered style={styles.card}>
      <View style={{ gap: theme.spacing.sm }}>
        <View style={[styles.header, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
          <AppAvatar name={authorName} size="sm" />

          <View style={[styles.authorMeta, { gap: theme.spacing.xxs }]}>
            <View
              style={[styles.authorLine, { flexDirection: rowDirection, gap: theme.spacing.xs }]}
            >
              <AppText
                variant="body"
                color="textPrimary"
                weight="semibold"
                numberOfLines={1}
                style={styles.authorName}
              >
                {authorName}
              </AppText>
              {isOwnReview ? (
                <AppBadge
                  label={t('admin.reviews.card.ownReviewBadge')}
                  tone="brandSubtle"
                  size="sm"
                />
              ) : null}
            </View>
            <AppText variant="caption" color="textSecondary" tabularNums numberOfLines={1}>
              {formattedDate}
            </AppText>
          </View>

          <RatingDisplay rating={review.rating} variant="chip" size="sm" />
        </View>

        <View style={[styles.productRow, { flexDirection: rowDirection, gap: theme.spacing.xs }]}>
          <Package size={theme.sizing.iconSize.xs} color={theme.colors.textMuted} />
          <AppText
            variant="caption"
            color="textSecondary"
            numberOfLines={1}
            style={styles.productLabel}
          >
            {productLabel}
          </AppText>
        </View>

        <AppText
          variant="bodySmall"
          color="textSecondary"
          numberOfLines={ADMIN_REVIEWS_UI.COMMENT_PREVIEW_LINES}
        >
          {review.review}
        </AppText>

        <AppDivider />

        <View style={[styles.actions, { flexDirection: rowDirection, gap: theme.spacing.md }]}>
          <View style={styles.actionItem}>
            <AppButton
              label={t('admin.reviews.card.viewDetails')}
              variant="secondary"
              size="sm"
              fullWidth
              disabled={disabled}
              onPress={() => onViewDetails(review)}
            />
          </View>
          {isOwnReview ? (
            <View style={styles.actionItem}>
              <AppButton
                label={t('admin.common.delete')}
                variant="destructive"
                size="sm"
                fullWidth
                disabled={disabled}
                onPress={() => onDelete(review)}
              />
            </View>
          ) : null}
        </View>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
  header: {
    alignItems: 'flex-start',
    width: '100%',
  },
  authorMeta: {
    flex: 1,
    minWidth: 0,
  },
  authorLine: {
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  authorName: {
    flexShrink: 1,
  },
  productRow: {
    alignItems: 'center',
    width: '100%',
  },
  productLabel: {
    flex: 1,
    minWidth: 0,
  },
  actions: {
    alignItems: 'center',
    width: '100%',
  },
  actionItem: {
    flex: 1,
  },
});
