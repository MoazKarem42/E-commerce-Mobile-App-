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
import {
  AdminHeader,
  AdminImagePicker,
  translateAdminValidationMessage,
} from '@/features/admin/shared';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { ADMIN_BLOG_COVER_ASPECT, ADMIN_BLOG_VALIDATION } from '../constants';
import { useAdminBlogForm } from '../hooks';

export function AdminBlogFormScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const {
    control,
    isEditMode,
    isLoadingDetail,
    isDetailError,
    detailError,
    isSubmitting,
    serverError,
    imageValue,
    handlers,
  } = useAdminBlogForm();

  const headerTitle = isEditMode ? t('admin.blogs.editTitle') : t('admin.blogs.createTitle');
  const submitLabel = isEditMode
    ? isSubmitting
      ? t('admin.blogs.actions.saving')
      : t('admin.blogs.actions.save')
    : isSubmitting
      ? t('admin.blogs.actions.creating')
      : t('admin.blogs.actions.create');

  const showSubmitBar = !isLoadingDetail && !isDetailError;

  return (
    <ScreenContainer
      scroll={false}
      padded={false}
      backgroundVariant="primary"
      edges={['left', 'right']}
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
              <View style={{ gap: theme.spacing.lg }}>
                <View style={{ gap: theme.spacing.xs }}>
                  <Skeleton width="35%" height={theme.spacing.md} radius="xs" />
                  <Skeleton
                    width="100%"
                    height={theme.sizing.thumbnailSize.xl + theme.spacing.xl}
                    radius="card"
                  />
                </View>
                <View style={{ gap: theme.spacing.xs }}>
                  <Skeleton width="25%" height={theme.spacing.md} radius="xs" />
                  <Skeleton width="100%" height={theme.sizing.inputHeight.md} radius="input" />
                </View>
                <View style={{ gap: theme.spacing.xs }}>
                  <Skeleton width="30%" height={theme.spacing.md} radius="xs" />
                  <Skeleton width="100%" height={theme.sizing.inputHeight.md} radius="input" />
                </View>
                <View style={{ gap: theme.spacing.xs }}>
                  <Skeleton width="30%" height={theme.spacing.md} radius="xs" />
                  <Skeleton
                    width="100%"
                    height={theme.sizing.inputHeight.textAreaMin + theme.spacing.xxl}
                    radius="input"
                  />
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
                <View style={{ gap: theme.spacing.lg }}>
                  <AdminImagePicker
                    mode="single"
                    label={t('admin.blogs.fields.coverImage')}
                    hint={t('admin.blogs.fields.coverImageHint')}
                    value={imageValue}
                    onChange={handlers.onImageChange}
                    aspect={ADMIN_BLOG_COVER_ASPECT}
                    disabled={isSubmitting}
                  />

                  <Controller
                    control={control}
                    name="title"
                    render={({ field: { onChange, onBlur, value }, fieldState }) => (
                      <AppInput
                        label={t('admin.blogs.fields.title')}
                        labelColor="textPrimary"
                        required
                        placeholder={t('admin.blogs.fields.titlePlaceholder')}
                        value={value}
                        onChangeText={(text) => {
                          handlers.clearServerError();
                          onChange(text);
                        }}
                        onBlur={onBlur}
                        maxLength={ADMIN_BLOG_VALIDATION.TITLE_MAX_LENGTH}
                        autoCapitalize="sentences"
                        returnKeyType="next"
                        editable={!isSubmitting}
                        error={translateAdminValidationMessage(fieldState.error?.message, t)}
                      />
                    )}
                  />

                  <Controller
                    control={control}
                    name="category"
                    render={({ field: { onChange, onBlur, value }, fieldState }) => (
                      <AppInput
                        label={t('admin.blogs.fields.category')}
                        labelColor="textPrimary"
                        placeholder={t('admin.blogs.fields.categoryPlaceholder')}
                        helperText={t('admin.blogs.fields.categoryHelper')}
                        value={value}
                        onChangeText={(text) => {
                          handlers.clearServerError();
                          onChange(text);
                        }}
                        onBlur={onBlur}
                        maxLength={ADMIN_BLOG_VALIDATION.CATEGORY_MAX_LENGTH}
                        autoCapitalize="words"
                        returnKeyType="next"
                        editable={!isSubmitting}
                        error={translateAdminValidationMessage(fieldState.error?.message, t)}
                      />
                    )}
                  />

                  <Controller
                    control={control}
                    name="description"
                    render={({ field: { onChange, onBlur, value }, fieldState }) => (
                      <AppTextArea
                        label={t('admin.blogs.fields.description')}
                        required
                        placeholder={t('admin.blogs.fields.descriptionPlaceholder')}
                        value={value}
                        onChangeText={(text) => {
                          handlers.clearServerError();
                          onChange(text);
                        }}
                        onBlur={onBlur}
                        minHeight={theme.sizing.inputHeight.textAreaMin + theme.spacing.xxl}
                        editable={!isSubmitting}
                        showCounter={false}
                        error={translateAdminValidationMessage(fieldState.error?.message, t)}
                      />
                    )}
                  />
                </View>
              </AppCard>
            </>
          )}
        </ScrollView>

        {showSubmitBar ? (
          <StickyActionBar>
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
