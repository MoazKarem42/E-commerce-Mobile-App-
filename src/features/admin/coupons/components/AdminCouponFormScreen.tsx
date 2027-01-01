import React, { type ComponentRef, useRef } from 'react';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  type TextInput,
  View,
} from 'react-native';

import { ErrorState } from '@/components/feedback/ErrorState';
import { InlineBanner } from '@/components/feedback/InlineBanner';
import { Skeleton } from '@/components/feedback/Skeleton';
import { AppInput } from '@/components/forms/AppInput';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AdminHeader, translateAdminValidationMessage } from '@/features/admin/shared';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { useAdminCouponForm } from '../hooks';

export function AdminCouponFormScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const discountInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const expireInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const {
    control,
    isEditMode,
    isLoadingDetail,
    isDetailError,
    detailError,
    isSubmitting,
    serverError,
    handlers,
  } = useAdminCouponForm();

  const headerTitle = isEditMode ? t('admin.coupons.editTitle') : t('admin.coupons.createTitle');
  const submitLabel = isSubmitting
    ? t('admin.common.saving')
    : isEditMode
      ? t('admin.common.save')
      : t('admin.common.create');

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
                  <Skeleton width="35%" height={theme.spacing.md} radius="xs" />
                  <Skeleton width="100%" height={theme.sizing.inputHeight.md} radius="input" />
                </View>
                <View style={{ gap: theme.spacing.xs }}>
                  <Skeleton width="45%" height={theme.spacing.md} radius="xs" />
                  <Skeleton width="100%" height={theme.sizing.inputHeight.md} radius="input" />
                </View>
                <View style={{ gap: theme.spacing.xs }}>
                  <Skeleton width="50%" height={theme.spacing.md} radius="xs" />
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
                  <Controller
                    control={control}
                    name="name"
                    render={({ field: { onChange, onBlur, value }, fieldState }) => (
                      <AppInput
                        label={t('admin.coupons.fields.codeLabel')}
                        labelColor="textPrimary"
                        required
                        forceLTR
                        placeholder={t('admin.coupons.fields.codePlaceholder')}
                        helperText={t('admin.coupons.fields.codeHint')}
                        value={value}
                        onChangeText={(text) => {
                          handlers.clearServerError();
                          onChange(text.toUpperCase());
                        }}
                        onBlur={onBlur}
                        autoCapitalize="characters"
                        autoCorrect={false}
                        returnKeyType="next"
                        blurOnSubmit={false}
                        onSubmitEditing={() => discountInputRef.current?.focus()}
                        editable={!isSubmitting}
                        error={translateAdminValidationMessage(fieldState.error?.message, t)}
                      />
                    )}
                  />

                  <Controller
                    control={control}
                    name="discount"
                    render={({ field: { onChange, onBlur, value }, fieldState }) => (
                      <AppInput
                        ref={discountInputRef}
                        label={t('admin.coupons.fields.discountLabel')}
                        labelColor="textPrimary"
                        required
                        forceLTR
                        placeholder={t('admin.coupons.fields.discountPlaceholder')}
                        value={value}
                        onChangeText={(text) => {
                          handlers.clearServerError();
                          onChange(text);
                        }}
                        onBlur={onBlur}
                        keyboardType="decimal-pad"
                        returnKeyType="next"
                        blurOnSubmit={false}
                        onSubmitEditing={() => expireInputRef.current?.focus()}
                        editable={!isSubmitting}
                        error={translateAdminValidationMessage(fieldState.error?.message, t)}
                      />
                    )}
                  />

                  <Controller
                    control={control}
                    name="expire"
                    render={({ field: { onChange, onBlur, value }, fieldState }) => (
                      <AppInput
                        ref={expireInputRef}
                        label={t('admin.coupons.fields.expireLabel')}
                        labelColor="textPrimary"
                        required
                        forceLTR
                        placeholder={t('admin.coupons.fields.expirePlaceholder')}
                        helperText={t('admin.coupons.fields.expireHint')}
                        value={value}
                        onChangeText={(text) => {
                          handlers.clearServerError();
                          onChange(text);
                        }}
                        onBlur={onBlur}
                        autoCapitalize="none"
                        autoCorrect={false}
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
                  label={submitLabel}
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
