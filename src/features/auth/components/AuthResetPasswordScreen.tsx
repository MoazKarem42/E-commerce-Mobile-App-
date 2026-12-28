import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import React, { type ComponentRef, useCallback, useEffect, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  type TextInput,
  View,
} from 'react-native';

import { PasswordInput } from '@/components/forms/PasswordInput';
import { AppButton } from '@/components/ui/AppButton';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useToast } from '@/hooks/useToast';
import { ScreenContainer } from '@/layouts/ScreenContainer';
import { ROUTES } from '@/navigation/routes';

import { mapAuthApiError, useResetPasswordMutation } from '../hooks';
import {
  resetPasswordFormSchema,
  type ResetPasswordFormValues,
  translateAuthValidationMessage,
} from '../schemas';
import { AuthErrorBanner } from './AuthErrorBanner';
import { AuthHeader } from './AuthHeader';
import { AuthIntro } from './AuthIntro';
import { AuthStepIndicator } from './AuthStepIndicator';

function normalizeEmailParam(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;
  return (raw ?? '').trim().toLowerCase();
}

export function AuthResetPasswordScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const { notify } = useToast();
  const params = useLocalSearchParams();
  const email = normalizeEmailParam(params.email);

  const resetPasswordMutation = useResetPasswordMutation();
  const confirmRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const { control, handleSubmit, setError, clearErrors } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordFormSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  useEffect(() => {
    if (!email) {
      router.replace(ROUTES.AUTH_FORGOT_PASSWORD);
    }
  }, [email]);

  const navigateToLoginCleanly = useCallback(() => {
    router.dismissTo(ROUTES.AUTH_LOGIN);
  }, []);

  if (!email) {
    return null;
  }

  const isPending = resetPasswordMutation.isPending;

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.AUTH_FORGOT_PASSWORD);
  };

  const onSubmit = async (values: ResetPasswordFormValues) => {
    setServerError(null);

    try {
      await resetPasswordMutation.mutateAsync({ email, password: values.password });
      notify(t('auth.toasts.passwordResetSuccess'), { tone: 'success' });
      navigateToLoginCleanly();
    } catch (error) {
      const mapped = mapAuthApiError(error, t, 'resetPassword');
      if (mapped.fieldErrors.password) {
        setError('password', { type: 'server', message: mapped.fieldErrors.password });
      }
      setServerError(mapped.message);
    }
  };

  const submitForm = () => {
    void handleSubmit(onSubmit)();
  };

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
        onBackPress={handleBack}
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
                    onChangeText={(text) => {
                      if (serverError) {
                        setServerError(null);
                      }
                      if (fieldState.error) {
                        clearErrors('password');
                      }
                      field.onChange(text);
                    }}
                    onBlur={field.onBlur}
                    forceLTR
                    autoComplete="new-password"
                    textContentType="newPassword"
                    returnKeyType="next"
                    onSubmitEditing={() => confirmRef.current?.focus()}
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
                    ref={confirmRef}
                    label={t('auth.fields.confirmNewPasswordLabel')}
                    labelColor="textPrimary"
                    placeholder={t('auth.fields.confirmNewPasswordPlaceholder')}
                    showPasswordLabel={t('auth.a11y.showPassword')}
                    hidePasswordLabel={t('auth.a11y.hidePassword')}
                    value={field.value}
                    onChangeText={(text) => {
                      if (serverError) {
                        setServerError(null);
                      }
                      if (fieldState.error) {
                        clearErrors('confirmPassword');
                      }
                      field.onChange(text);
                    }}
                    onBlur={field.onBlur}
                    forceLTR
                    autoComplete="new-password"
                    textContentType="newPassword"
                    returnKeyType="done"
                    onSubmitEditing={submitForm}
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
                  onPress={submitForm}
                />
                <AppButton
                  variant="secondary"
                  size="lg"
                  fullWidth
                  disabled={isPending}
                  label={t('auth.resetPassword.backToSignIn')}
                  onPress={navigateToLoginCleanly}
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
