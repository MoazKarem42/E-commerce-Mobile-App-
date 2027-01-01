import React from 'react';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';

import { InlineBanner } from '@/components/feedback/InlineBanner';
import { PasswordInput } from '@/components/forms/PasswordInput';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { useChangePasswordForm } from '../hooks/useChangePasswordForm';
import { translateProfileValidationMessage } from '../schemas';

export function ChangePasswordScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const form = useChangePasswordForm();

  return (
    <ScreenContainer
      scroll={false}
      padded={false}
      backgroundVariant="primary"
      edges={['top', 'bottom', 'left', 'right']}
    >
      <ScreenHeader
        variant="stack"
        showBack
        title={t('profile.password.title')}
        onBackPress={form.handlers.handleBack}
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
              paddingBottom: theme.spacing.xxxl,
              gap: theme.spacing.lg,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <AppText variant="bodySmall" color="textSecondary">
            {t('profile.password.helper')}
          </AppText>

          {form.serverError ? (
            <InlineBanner
              tone="danger"
              message={form.serverError}
              onDismiss={form.handlers.clearServerError}
            />
          ) : null}

          <View style={{ gap: theme.spacing.formGap }}>
            <Controller
              control={form.control}
              name="password"
              render={({ field: { onChange, onBlur, value }, fieldState }) => (
                <PasswordInput
                  label={t('profile.password.currentPassword')}
                  placeholder={t('profile.password.currentPasswordPlaceholder')}
                  value={value}
                  onChangeText={(text) => {
                    form.handlers.clearServerError();
                    onChange(text);
                  }}
                  onBlur={onBlur}
                  forceLTR={value.length > 0}
                  showPasswordLabel={t('auth.a11y.showPassword')}
                  hidePasswordLabel={t('auth.a11y.hidePassword')}
                  autoComplete="password"
                  textContentType="password"
                  returnKeyType="next"
                  onSubmitEditing={() => form.refs.newPasswordRef.current?.focus()}
                  editable={!form.isPending}
                  error={translateProfileValidationMessage(fieldState.error?.message, t)}
                />
              )}
            />

            <Controller
              control={form.control}
              name="newPassword"
              render={({ field: { onChange, onBlur, value }, fieldState }) => (
                <PasswordInput
                  ref={form.refs.newPasswordRef}
                  label={t('profile.password.newPassword')}
                  placeholder={t('profile.password.newPasswordPlaceholder')}
                  value={value}
                  onChangeText={(text) => {
                    form.handlers.clearServerError();
                    onChange(text);
                  }}
                  onBlur={onBlur}
                  forceLTR={value.length > 0}
                  showPasswordLabel={t('auth.a11y.showPassword')}
                  hidePasswordLabel={t('auth.a11y.hidePassword')}
                  autoComplete="new-password"
                  textContentType="newPassword"
                  returnKeyType="next"
                  onSubmitEditing={() => form.refs.confirmPasswordRef.current?.focus()}
                  editable={!form.isPending}
                  error={translateProfileValidationMessage(fieldState.error?.message, t)}
                />
              )}
            />

            <Controller
              control={form.control}
              name="confirmPassword"
              render={({ field: { onChange, onBlur, value }, fieldState }) => (
                <PasswordInput
                  ref={form.refs.confirmPasswordRef}
                  label={t('profile.password.confirmPassword')}
                  placeholder={t('profile.password.confirmPasswordPlaceholder')}
                  value={value}
                  onChangeText={(text) => {
                    form.handlers.clearServerError();
                    onChange(text);
                  }}
                  onBlur={onBlur}
                  forceLTR={value.length > 0}
                  showPasswordLabel={t('auth.a11y.showPassword')}
                  hidePasswordLabel={t('auth.a11y.hidePassword')}
                  autoComplete="new-password"
                  textContentType="newPassword"
                  returnKeyType="done"
                  onSubmitEditing={form.handlers.submitForm}
                  editable={!form.isPending}
                  error={translateProfileValidationMessage(fieldState.error?.message, t)}
                />
              )}
            />
          </View>

          <View style={{ paddingTop: theme.spacing.sm }}>
            <AppButton
              label={t('profile.password.submit')}
              variant="primary"
              size="lg"
              fullWidth
              loading={form.isPending}
              onPress={form.handlers.submitForm}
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
  content: {
    flexGrow: 1,
  },
});
