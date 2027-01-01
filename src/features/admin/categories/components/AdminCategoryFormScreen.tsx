import React from 'react';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ErrorState } from '@/components/feedback/ErrorState';
import { InlineBanner } from '@/components/feedback/InlineBanner';
import { Skeleton } from '@/components/feedback/Skeleton';
import { AppInput } from '@/components/forms/AppInput';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import {
  AdminHeader,
  AdminImagePicker,
  AdminSelectField,
  translateAdminValidationMessage,
} from '@/features/admin/shared';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { useAdminCategoryForm } from '../hooks';

export function AdminCategoryFormScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const {
    entityType,
    isEditMode,
    control,
    imageValue,
    categoryOptions,
    isLoadingOptions,
    isLoadingDetail,
    isDetailError,
    detailError,
    isSubmitting,
    serverError,
    handlers,
  } = useAdminCategoryForm();

  const isSubCategory = entityType === 'subcategory';

  const headerTitle = isSubCategory
    ? isEditMode
      ? t('admin.categories.editSubCategoryTitle')
      : t('admin.categories.createSubCategoryTitle')
    : isEditMode
      ? t('admin.categories.editCategoryTitle')
      : t('admin.categories.createCategoryTitle');

  return (
    <ScreenContainer
      scroll={false}
      padded={false}
      backgroundVariant="primary"
      edges={['left', 'right']}
    >
      <AdminHeader
        variant="subpage"
        eyebrow={t('admin.nav.catalogEyebrow')}
        title={headerTitle}
        onBackPress={handlers.onCancel}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[
            styles.content,
            {
              paddingHorizontal: theme.spacing.screenPadding,
              paddingTop: theme.spacing.lg,
              paddingBottom: Math.max(insets.bottom, theme.spacing.lg) + theme.spacing.xl,
              gap: theme.spacing.formGap,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {isLoadingDetail ? (
            <AppCard padding="lg">
              <View style={{ gap: theme.spacing.formGap }}>
                {!isSubCategory ? (
                  <View style={{ gap: theme.spacing.xs }}>
                    <Skeleton width="28%" height={theme.sizing.iconSize.xs} radius="xs" />
                    <Skeleton
                      width="100%"
                      height={theme.sizing.thumbnailSize.xl + theme.spacing.xxl}
                      radius="card"
                    />
                  </View>
                ) : (
                  <View style={{ gap: theme.spacing.xs }}>
                    <Skeleton width="36%" height={theme.sizing.iconSize.xs} radius="xs" />
                    <Skeleton width="100%" height={theme.sizing.inputHeight.md} radius="input" />
                  </View>
                )}
                <View style={{ gap: theme.spacing.xs }}>
                  <Skeleton width="24%" height={theme.sizing.iconSize.xs} radius="xs" />
                  <Skeleton width="100%" height={theme.sizing.inputHeight.md} radius="input" />
                </View>
              </View>
            </AppCard>
          ) : isDetailError ? (
            <ErrorState
              error={detailError}
              title={t('admin.errors.loadFailed')}
              onRetry={handlers.onRetryDetail}
            />
          ) : (
            <>
              {serverError ? (
                <InlineBanner
                  tone="danger"
                  message={serverError}
                  onDismiss={handlers.onClearServerError}
                />
              ) : null}

              <AppCard padding="lg">
                <View style={{ gap: theme.spacing.formGap }}>
                  {!isSubCategory ? (
                    <AdminImagePicker
                      mode="single"
                      label={t('admin.categories.fields.image')}
                      hint={t('admin.categories.fields.imageHint')}
                      value={imageValue}
                      onChange={handlers.onImageChange}
                      aspect={[1, 1]}
                      disabled={isSubmitting}
                    />
                  ) : (
                    <Controller
                      control={control}
                      name="category"
                      render={({ field: { onChange, value }, fieldState: { error } }) => (
                        <AdminSelectField
                          label={t('admin.categories.fields.parentCategory')}
                          placeholder={t('admin.categories.fields.parentCategoryPlaceholder')}
                          required
                          value={value}
                          options={categoryOptions}
                          onChange={(nextValue) => {
                            handlers.onClearServerError();
                            onChange(nextValue);
                          }}
                          loading={isLoadingOptions}
                          disabled={isSubmitting}
                          error={translateAdminValidationMessage(error?.message, t)}
                        />
                      )}
                    />
                  )}

                  <Controller
                    control={control}
                    name="name"
                    render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
                      <AppInput
                        label={t('admin.categories.fields.name')}
                        placeholder={t('admin.categories.fields.namePlaceholder')}
                        required
                        value={value}
                        onChangeText={(text) => {
                          handlers.onClearServerError();
                          onChange(text);
                        }}
                        onBlur={onBlur}
                        disabled={isSubmitting}
                        returnKeyType="done"
                        onSubmitEditing={handlers.onSubmit}
                        error={translateAdminValidationMessage(error?.message, t)}
                      />
                    )}
                  />
                </View>
              </AppCard>

              <View style={[styles.actions, { gap: theme.spacing.sm }]}>
                <View style={styles.actionButton}>
                  <AppButton
                    label={t('admin.common.cancel')}
                    variant="secondary"
                    size="lg"
                    fullWidth
                    disabled={isSubmitting}
                    onPress={handlers.onCancel}
                  />
                </View>
                <View style={styles.actionButton}>
                  <AppButton
                    label={isSubmitting ? t('admin.common.saving') : t('admin.common.save')}
                    variant="primary"
                    size="lg"
                    fullWidth
                    loading={isSubmitting}
                    onPress={handlers.onSubmit}
                  />
                </View>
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
  content: {
    flexGrow: 1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    flex: 1,
  },
});
