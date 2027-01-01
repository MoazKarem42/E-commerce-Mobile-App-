import React from 'react';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';

import { PasswordInput } from '@/components/forms/PasswordInput';
import { AppButton } from '@/components/ui/AppButton';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { useResetPasswordForm } from '../hooks/useResetPasswordForm';
import { translateAuthValidationMessage } from '../schemas';
import { AuthErrorBanner } from './AuthErrorBanner';
import { AuthHeader } from './AuthHeader';
import { AuthIntro } from './AuthIntro';
import { AuthStepIndicator } from './AuthStepIndicator';

export function AuthResetPasswordScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const { email, control, isPending, serverError, refs, handlers } = useResetPasswordForm();

  if (!email) {
    return null;
  }

  return (
    <ScreenContainer
      scroll={false}
      backgroundVariant="secondary"
      padded={false}
      edges={['top', 'bottom']}
    >
      <AuthHeader
        mode="title"
        title={t('auth.resetPassword.headerTitle')}
        onBackPress={handlers.handleBack}
      />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.flex}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingHorizontal: theme.spacing.lg,
              paddingVertical: theme.spacing.xxl,
            },
          ]}
        >
          <View style={{ gap: theme.spacing.xxl }}>
            <AuthStepIndicator currentStep={3} />
            <AuthIntro
              title={t('auth.resetPassword.title')}
              subtitle={t('auth.resetPassword.subtitle')}
            />
            <AuthErrorBanner tone="danger" message={serverError} />
            <View style={{ gap: theme.spacing.formGap }}>
              <Controller
                control={control}
                name="password"
                render={({ field, fieldState }) => (
                  <PasswordInput
                    label={t('auth.fields.newPasswordLabel')}
                    labelColor="textPrimary"
                    placeholder={t('auth.fields.newPasswordPlaceholder')}
                    helperText={t('auth.fields.newPasswordHelper')}
                    showPasswordLabel={t('auth.a11y.showPassword')}
                    hidePasswordLabel={t('auth.a11y.hidePassword')}
                    value={field.value}
                    onChangeText={(text) =>
                      handlers.handleFieldChange(
                        'password',
                        text,
                        Boolean(fieldState.error),
                        field.onChange,
                      )
                    }
                    onBlur={field.onBlur}
                    forceLTR={field.value.length > 0}
                    autoComplete="new-password"
                    textContentType="newPassword"
                    returnKeyType="next"
                    onSubmitEditing={handlers.focusConfirmPassword}
                    error={translateAuthValidationMessage(fieldState.error?.message, t)}
                    editable={!isPending}
                  />
                )}
              />

              <Controller
                control={control}
                name="confirmPassword"
                render={({ field, fieldState }) => (
                  <PasswordInput
                    ref={refs.confirmRef}
                    label={t('auth.fields.confirmNewPasswordLabel')}
                    labelColor="textPrimary"
                    placeholder={t('auth.fields.confirmNewPasswordPlaceholder')}
                    showPasswordLabel={t('auth.a11y.showPassword')}
                    hidePasswordLabel={t('auth.a11y.hidePassword')}
                    value={field.value}
                    onChangeText={(text) =>
                      handlers.handleFieldChange(
                        'confirmPassword',
                        text,
                        Boolean(fieldState.error),
                        field.onChange,
                      )
                    }
                    onBlur={field.onBlur}
                    forceLTR={field.value.length > 0}
                    autoComplete="new-password"
                    textContentType="newPassword"
                    returnKeyType="done"
                    onSubmitEditing={handlers.submitForm}
                    error={translateAuthValidationMessage(fieldState.error?.message, t)}
                    editable={!isPending}
                  />
                )}
              />

              <View style={{ gap: theme.spacing.md }}>
                <AppButton
                  variant="primary"
                  size="lg"
                  fullWidth
                  loading={isPending}
                  label={
                    isPending ? t('auth.resetPassword.submitting') : t('auth.resetPassword.submit')
                  }
                  onPress={handlers.submitForm}
                />
                <AppButton
                  variant="ghost"
                  size="md"
                  fullWidth
                  disabled={isPending}
                  label={t('auth.resetPassword.backToSignIn')}
                  onPress={handlers.handleBackToSignIn}
                />
              </View>
            </View>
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
  scrollContent: {
    flexGrow: 1,
  },
});
