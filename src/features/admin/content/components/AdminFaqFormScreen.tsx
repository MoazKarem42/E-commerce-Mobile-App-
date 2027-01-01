import React from 'react';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';

import { ErrorState } from '@/components/feedback/ErrorState';
import { InlineBanner } from '@/components/feedback/InlineBanner';
import { Skeleton } from '@/components/feedback/Skeleton';
import { AppInput } from '@/components/forms/AppInput';
import { AppTextArea } from '@/components/forms/AppTextArea';
import { StickyActionBar } from '@/components/layout/StickyActionBar';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AdminHeader, translateAdminValidationMessage } from '@/features/admin/shared';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { ADMIN_CONTENT_LIMITS } from '../constants';
import { useAdminFaqForm } from '../hooks';

export function AdminFaqFormScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const {
    control,
    isEditMode,
    isLoadingDetail,
    isDetailError,
    isNotFound,
    detailError,
    isSubmitting,
    serverError,
    handlers,
  } = useAdminFaqForm();

  const headerTitle = isEditMode
    ? t('admin.content.faqs.editTitle')
    : t('admin.content.faqs.createTitle');

  const submitLabel = isEditMode
    ? isSubmitting
      ? t('admin.content.faqs.actions.saving')
      : t('admin.content.faqs.actions.save')
    : isSubmitting
      ? t('admin.content.faqs.actions.creating')
      : t('admin.content.faqs.actions.create');

  const showForm = !isLoadingDetail && !isDetailError && !isNotFound;

  return (
    <ScreenContainer
      scroll={false}
      padded={false}
      backgroundVariant="primary"
      edges={['bottom', 'left', 'right']}
    >
      <AdminHeader variant="subpage" title={headerTitle} onBackPress={handlers.onBack} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingHorizontal: theme.spacing.screenPadding,
              paddingTop: theme.spacing.lg,
              paddingBottom: theme.spacing.xxl,
              gap: theme.spacing.lg,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {isLoadingDetail ? (
            <AppCard variant="surface" padding="lg" bordered>
              <View style={{ gap: theme.spacing.formGap }}>
                <View style={{ gap: theme.spacing.xs }}>
                  <Skeleton width="32%" height={theme.spacing.md} radius="xs" />
                  <Skeleton width="100%" height={theme.sizing.inputHeight.md} radius="input" />
                </View>
                <View style={{ gap: theme.spacing.xs }}>
                  <Skeleton width="28%" height={theme.spacing.md} radius="xs" />
                  <Skeleton
                    width="100%"
                    height={ADMIN_CONTENT_LIMITS.FAQ_TEXT_AREA_MIN_HEIGHT}
                    radius="input"
                  />
                </View>
                <View style={{ gap: theme.spacing.xs }}>
                  <Skeleton width="35%" height={theme.spacing.md} radius="xs" />
                  <Skeleton width="100%" height={theme.sizing.inputHeight.md} radius="input" />
                </View>
              </View>
            </AppCard>
          ) : isDetailError ? (
            <ErrorState
              error={detailError}
              title={t('admin.errors.loadFailed')}
              retryLabel={t('admin.common.retry')}
              onRetry={handlers.onRetryDetail}
            />
          ) : isNotFound ? (
            <ErrorState
              title={t('admin.errors.notFound')}
              retryLabel={t('admin.common.back')}
              onRetry={handlers.onBack}
            />
          ) : (
            <>
              {serverError ? (
                <InlineBanner
                  tone="danger"
                  message={serverError}
                  onDismiss={handlers.clearServerError}
                />
              ) : null}

              <AppCard variant="surface" padding="lg" bordered>
                <View style={{ gap: theme.spacing.formGap }}>
                  <Controller
                    control={control}
                    name="question"
                    render={({ field: { onChange, onBlur, value }, fieldState }) => (
                      <AppInput
                        label={t('admin.content.faqs.fields.question')}
                        labelColor="textPrimary"
                        required
                        placeholder={t('admin.content.faqs.fields.questionPlaceholder')}
                        value={value}
                        onChangeText={(text) => {
                          handlers.clearServerError();
                          onChange(text);
                        }}
                        onBlur={onBlur}
                        editable={!isSubmitting}
                        error={translateAdminValidationMessage(fieldState.error?.message, t)}
                      />
                    )}
                  />

                  <Controller
                    control={control}
                    name="answer"
                    render={({ field: { onChange, onBlur, value }, fieldState }) => (
                      <AppTextArea
                        label={t('admin.content.faqs.fields.answer')}
                        required
                        placeholder={t('admin.content.faqs.fields.answerPlaceholder')}
                        value={value}
                        onChangeText={(text) => {
                          handlers.clearServerError();
                          onChange(text);
                        }}
                        onBlur={onBlur}
                        minHeight={ADMIN_CONTENT_LIMITS.FAQ_TEXT_AREA_MIN_HEIGHT}
                        editable={!isSubmitting}
                        error={translateAdminValidationMessage(fieldState.error?.message, t)}
                      />
                    )}
                  />

                  <Controller
                    control={control}
                    name="order"
                    render={({ field: { onChange, onBlur, value }, fieldState }) => (
                      <AppInput
                        label={t('admin.content.faqs.fields.order')}
                        labelColor="textPrimary"
                        placeholder={t('admin.content.faqs.fields.orderPlaceholder')}
                        helperText={t('admin.content.faqs.fields.orderHelper')}
                        value={value}
                        onChangeText={(text) => {
                          handlers.clearServerError();
                          onChange(text.replace(/[^\d]/g, ''));
                        }}
                        onBlur={onBlur}
                        keyboardType="number-pad"
                        forceLTR
                        editable={!isSubmitting}
                        error={translateAdminValidationMessage(fieldState.error?.message, t)}
                      />
                    )}
                  />
                </View>
              </AppCard>
            </>
          )}
        </ScrollView>

        {showForm ? (
          <StickyActionBar includeSafeAreaBottom={false}>
            <AppButton
              label={submitLabel}
              variant="primary"
              size="lg"
              fullWidth
              loading={isSubmitting}
              onPress={handlers.onSubmit}
            />
          </StickyActionBar>
        ) : null}
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
});
