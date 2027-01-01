import React from 'react';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';

import { ErrorState } from '@/components/feedback/ErrorState';
import { InlineBanner } from '@/components/feedback/InlineBanner';
import { Skeleton } from '@/components/feedback/Skeleton';
import { AppInput } from '@/components/forms/AppInput';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import {
  AdminHeader,
  AdminImagePicker,
  translateAdminValidationMessage,
} from '@/features/admin/shared';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { useAdminBrandForm } from '../hooks';

export function AdminBrandFormScreen() {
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
  } = useAdminBrandForm();

  const headerTitle = isEditMode ? t('admin.brands.editTitle') : t('admin.brands.createTitle');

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
              <View style={{ gap: theme.spacing.lg }}>
                <View style={{ gap: theme.spacing.xs }}>
                  <Skeleton width="40%" height={theme.sizing.iconSize.xs} radius="xs" />
                  <Skeleton
                    width="100%"
                    height={theme.sizing.thumbnailSize.xl + theme.spacing.xl}
                    radius="card"
                  />
                </View>
                <View style={{ gap: theme.spacing.xs }}>
                  <Skeleton width="35%" height={theme.sizing.iconSize.xs} radius="xs" />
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
                    label={t('admin.brands.fields.image')}
                    hint={t('admin.brands.fields.imageHint')}
                    value={imageValue}
                    onChange={handlers.onImageChange}
                    aspect={[1, 1]}
                    disabled={isSubmitting}
                  />

                  <Controller
                    control={control}
                    name="name"
                    render={({ field: { onChange, onBlur, value }, fieldState }) => (
                      <AppInput
                        label={t('admin.brands.fields.name')}
                        labelColor="textPrimary"
                        required
                        placeholder={t('admin.brands.fields.namePlaceholder')}
                        value={value}
                        onChangeText={(text) => {
                          handlers.clearServerError();
                          onChange(text);
                        }}
                        onBlur={onBlur}
                        autoCapitalize="words"
                        returnKeyType="done"
                        onSubmitEditing={handlers.onSubmit}
                        editable={!isSubmitting}
                        error={translateAdminValidationMessage(fieldState.error?.message, t)}
                      />
                    )}
                  />
                </View>
              </AppCard>

              <View style={{ gap: theme.spacing.sm }}>
                <AppButton
                  label={isSubmitting ? t('admin.common.saving') : t('admin.common.save')}
                  variant="primary"
                  size="lg"
                  fullWidth
                  loading={isSubmitting}
                  onPress={handlers.onSubmit}
                />
                <AppButton
                  label={t('admin.common.cancel')}
                  variant="secondary"
                  size="lg"
                  fullWidth
                  disabled={isSubmitting}
                  onPress={handlers.onBack}
                />
              </View>
            </>
          )}
        </ScrollView>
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
