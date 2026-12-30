import { MapPinOff } from 'lucide-react-native';
import React from 'react';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';

import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { InlineBanner } from '@/components/feedback/InlineBanner';
import { Skeleton } from '@/components/feedback/Skeleton';
import { AppInput } from '@/components/forms/AppInput';
import { AppTextArea } from '@/components/forms/AppTextArea';
import { PhoneInput } from '@/components/forms/PhoneInput';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { AppButton } from '@/components/ui/AppButton';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { useAddressForm } from '../hooks/useAddressForm';
import { translateAddressValidationMessage } from '../schemas';

export function AddressFormScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const {
    control,
    isEditMode,
    isInitialLoading,
    isNotFound,
    isError,
    loadError,
    isSubmitting,
    serverError,
    refs,
    handlers,
  } = useAddressForm();

  const headerTitle = isEditMode ? t('addresses.form.editTitle') : t('addresses.form.addTitle');
  const submitLabel = isEditMode ? t('addresses.form.submitEdit') : t('addresses.form.submitAdd');

  const header = (
    <ScreenHeader variant="stack" title={headerTitle} showBack onBackPress={handlers.handleBack} />
  );

  if (isInitialLoading) {
    return (
      <ScreenContainer scroll={false} padded={false}>
        {header}
        <View
          style={[
            styles.skeletonContainer,
            {
              paddingHorizontal: theme.spacing.screenPadding,
              paddingTop: theme.spacing.lg,
              gap: theme.spacing.formGap,
            },
          ]}
        >
          <Skeleton width="100%" height={theme.sizing.inputHeight.md} radius="input" />
          <Skeleton width="100%" height={theme.sizing.inputHeight.md} radius="input" />
          <Skeleton width="100%" height={theme.sizing.inputHeight.md} radius="input" />
          <Skeleton width="100%" height={theme.sizing.inputHeight.textAreaMin} radius="input" />
          <Skeleton width="100%" height={theme.sizing.inputHeight.md} radius="input" />
        </View>
      </ScreenContainer>
    );
  }

  if (isError) {
    return (
      <ScreenContainer scroll={false} padded={false}>
        {header}
        <View
          style={[
            styles.stateContainer,
            {
              paddingHorizontal: theme.spacing.screenPadding,
              paddingTop: theme.spacing.xl,
            },
          ]}
        >
          <ErrorState
            error={loadError}
            retryLabel={t('common.retry')}
            onRetry={handlers.handleRetry}
          />
        </View>
      </ScreenContainer>
    );
  }

  if (isNotFound) {
    return (
      <ScreenContainer scroll={false} padded={false}>
        {header}
        <View style={[styles.centeredState, { paddingHorizontal: theme.spacing.screenPadding }]}>
          <EmptyState
            icon={MapPinOff}
            title={t('addresses.form.notFound')}
            actionLabel={t('common.back')}
            actionVariant="primary"
            onAction={handlers.handleBack}
          />
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scroll={false} padded={false}>
      {header}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[
            styles.formContent,
            {
              paddingHorizontal: theme.spacing.screenPadding,
              paddingTop: theme.spacing.lg,
              paddingBottom: theme.spacing.xxxl,
              gap: theme.spacing.formGap,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {serverError ? (
            <InlineBanner
              tone="danger"
              message={serverError}
              onDismiss={handlers.clearServerError}
            />
          ) : null}

          <Controller
            control={control}
            name="alias"
            render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
              <AppInput
                label={t('addresses.form.alias')}
                placeholder={t('addresses.form.aliasPlaceholder')}
                value={value}
                onChangeText={(text) => {
                  handlers.clearServerError();
                  onChange(text);
                }}
                onBlur={onBlur}
                error={translateAddressValidationMessage(error?.message, t)}
                required
                disabled={isSubmitting}
                returnKeyType="next"
                blurOnSubmit={false}
                onSubmitEditing={() => refs.cityRef.current?.focus()}
              />
            )}
          />

          <Controller
            control={control}
            name="city"
            render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
              <AppInput
                ref={refs.cityRef}
                label={t('addresses.form.city')}
                placeholder={t('addresses.form.cityPlaceholder')}
                value={value}
                onChangeText={(text) => {
                  handlers.clearServerError();
                  onChange(text);
                }}
                onBlur={onBlur}
                error={translateAddressValidationMessage(error?.message, t)}
                required
                disabled={isSubmitting}
                returnKeyType="next"
                blurOnSubmit={false}
                onSubmitEditing={() => refs.postalCodeRef.current?.focus()}
              />
            )}
          />

          <Controller
            control={control}
            name="postalCode"
            render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
              <AppInput
                ref={refs.postalCodeRef}
                label={t('addresses.form.postalCode')}
                placeholder={t('addresses.form.postalCodePlaceholder')}
                value={value}
                onChangeText={(text) => {
                  handlers.clearServerError();
                  onChange(text);
                }}
                onBlur={onBlur}
                error={translateAddressValidationMessage(error?.message, t)}
                required
                disabled={isSubmitting}
                forceLTR
                autoCapitalize="characters"
                returnKeyType="next"
                blurOnSubmit={false}
                onSubmitEditing={() => refs.detailsRef.current?.focus()}
              />
            )}
          />

          <Controller
            control={control}
            name="details"
            render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
              <AppTextArea
                ref={refs.detailsRef}
                label={t('addresses.form.details')}
                placeholder={t('addresses.form.detailsPlaceholder')}
                value={value}
                onChangeText={(text) => {
                  handlers.clearServerError();
                  onChange(text);
                }}
                onBlur={onBlur}
                error={translateAddressValidationMessage(error?.message, t)}
                required
                disabled={isSubmitting}
                returnKeyType="next"
                onSubmitEditing={() => refs.phoneRef.current?.focus()}
              />
            )}
          />

          <Controller
            control={control}
            name="phone"
            render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
              <PhoneInput
                ref={refs.phoneRef}
                label={t('addresses.form.phone')}
                placeholder={t('addresses.form.phonePlaceholder')}
                value={value}
                onChangeText={(text) => {
                  handlers.clearServerError();
                  onChange(text);
                }}
                onBlur={onBlur}
                error={translateAddressValidationMessage(error?.message, t)}
                required
                disabled={isSubmitting}
                returnKeyType="done"
                onSubmitEditing={handlers.submitForm}
              />
            )}
          />

          <View style={{ marginTop: theme.spacing.sm }}>
            <AppButton
              label={submitLabel}
              variant="primary"
              size="lg"
              fullWidth
              loading={isSubmitting}
              onPress={handlers.submitForm}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  formContent: {
    flexGrow: 1,
  },
  skeletonContainer: {
    flex: 1,
  },
  stateContainer: {
    flex: 1,
  },
  centeredState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
