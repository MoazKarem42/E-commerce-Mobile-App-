import React from 'react';
import { type Control, Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppBottomSheet } from '@/components/feedback/AppBottomSheet';
import { InlineBanner } from '@/components/feedback/InlineBanner';
import { AppTextArea } from '@/components/forms/AppTextArea';
import { AppButton } from '@/components/ui/AppButton';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

import { REVIEWS_LIMITS } from '../constants';
import { type ReviewFormValues, translateReviewValidationMessage } from '../schemas';
import { RatingPicker } from './RatingPicker';

const REVIEW_SHEET_SNAP_POINTS = ['70%', '90%'];

export interface ReviewFormSheetProps {
  visible: boolean;
  isEditing: boolean;
  isSubmitting: boolean;
  serverError: string | null;
  control: Control<ReviewFormValues>;
  onClose: () => void;
  onDismissError: () => void;
  onSubmit: () => void;
}

export function ReviewFormSheet({
  visible,
  isEditing,
  isSubmitting,
  serverError,
  control,
  onClose,
  onDismissError,
  onSubmit,
}: ReviewFormSheetProps) {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();
  const { t } = useTranslation();

  return (
    <AppBottomSheet
      visible={visible}
      onClose={onClose}
      title={isEditing ? t('reviews.sheetEditTitle') : t('reviews.sheetCreateTitle')}
      snapPoints={REVIEW_SHEET_SNAP_POINTS}
      scrollable
      footer={
        <View style={[styles.footerRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
          <View style={styles.footerItem}>
            <AppButton
              label={t('common.cancel')}
              variant="secondary"
              size="md"
              fullWidth
              disabled={isSubmitting}
              onPress={onClose}
            />
          </View>
          <View style={styles.footerItem}>
            <AppButton
              label={isEditing ? t('reviews.submitEdit') : t('reviews.submitCreate')}
              variant="primary"
              size="md"
              fullWidth
              loading={isSubmitting}
              onPress={onSubmit}
            />
          </View>
        </View>
      }
    >
      <View style={[styles.body, { gap: theme.spacing.lg }]}>
        {serverError ? (
          <InlineBanner tone="danger" message={serverError} onDismiss={onDismissError} />
        ) : null}

        <Controller
          control={control}
          name="rating"
          render={({ field: { onChange, value }, fieldState }) => (
            <RatingPicker
              label={t('reviews.ratingLabel')}
              value={value}
              onChange={(nextRating) => {
                onDismissError();
                onChange(nextRating);
              }}
              disabled={isSubmitting}
              error={translateReviewValidationMessage(fieldState.error?.message, t)}
            />
          )}
        />

        <Controller
          control={control}
          name="review"
          render={({ field: { onChange, onBlur, value }, fieldState }) => (
            <AppTextArea
              label={t('reviews.commentLabel')}
              placeholder={t('reviews.commentPlaceholder')}
              value={value}
              onChangeText={(text) => {
                onDismissError();
                onChange(text);
              }}
              onBlur={onBlur}
              maxLength={REVIEWS_LIMITS.COMMENT_MAX}
              showCounter
              editable={!isSubmitting}
              error={translateReviewValidationMessage(fieldState.error?.message, t)}
            />
          )}
        />
      </View>
    </AppBottomSheet>
  );
}

const styles = StyleSheet.create({
  body: {
    width: '100%',
  },
  footerRow: {
    alignItems: 'center',
    width: '100%',
  },
  footerItem: {
    flex: 1,
  },
});
