import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';

import { AppInput } from '@/components/forms/AppInput';
import { AppButton } from '@/components/ui/AppButton';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useToast } from '@/hooks/useToast';
import { ScreenContainer } from '@/layouts/ScreenContainer';
import { ROUTES } from '@/navigation/routes';

import { mapAuthApiError, useForgotPasswordMutation } from '../hooks';
import {
  forgotPasswordFormSchema,
  type ForgotPasswordFormValues,
  translateAuthValidationMessage,
} from '../schemas';
import { AuthErrorBanner } from './AuthErrorBanner';
import { AuthFooterLink } from './AuthFooterLink';
import { AuthHeader } from './AuthHeader';
import { AuthIntro } from './AuthIntro';
import { AuthStepIndicator } from './AuthStepIndicator';

export function AuthForgotPasswordScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const { notify } = useToast();
  const forgotPasswordMutation = useForgotPasswordMutation();

  const [serverError, setServerError] = useState<string | null>(null);
  const [isDeactivated, setIsDeactivated] = useState(false);

  const { control, handleSubmit, setError, clearErrors } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordFormSchema),
    defaultValues: { email: '' },
  });

  const isPending = forgotPasswordMutation.isPending;

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.AUTH_LOGIN);
  };

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setServerError(null);
    setIsDeactivated(false);

    const normalizedEmail = values.email.trim().toLowerCase();

    try {
      await forgotPasswordMutation.mutateAsync({ email: normalizedEmail });
      notify(t('auth.toasts.otpSent'), { tone: 'success' });
      router.push({
        pathname: ROUTES.AUTH_OTP,
        params: { email: normalizedEmail },
      });
    } catch (error) {
      const mapped = mapAuthApiError(error, t, 'forgotPassword');
      if (mapped.fieldErrors.email) {
        setError('email', { type: 'server', message: mapped.fieldErrors.email });
      }
      setIsDeactivated(mapped.isDeactivated);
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
        title={t('auth.forgotPassword.headerTitle')}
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
              gap: theme.spacing.xxl,
            },
          ]}
        >
          <View style={{ gap: theme.spacing.xxl }}>
            <AuthStepIndicator currentStep={1} />
            <AuthIntro
              title={t('auth.forgotPassword.title')}
              subtitle={t('auth.forgotPassword.subtitle')}
            />
            <AuthErrorBanner
              tone="danger"
              title={isDeactivated ? t('auth.deactivatedBannerTitle') : undefined}
              message={serverError}
            />
            <View style={{ gap: theme.spacing.formGap }}>
              <Controller
                control={control}
                name="email"
                render={({ field, fieldState }) => (
                  <AppInput
                    label={t('auth.fields.emailLabel')}
                    labelColor="textPrimary"
                    placeholder={t('auth.fields.emailPlaceholder')}
                    value={field.value}
                    onChangeText={(text) => {
                      if (serverError) {
                        setServerError(null);
                        setIsDeactivated(false);
                      }
                      if (fieldState.error) {
                        clearErrors('email');
                      }
                      field.onChange(text);
                    }}
                    onBlur={field.onBlur}
                    forceLTR
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="email"
                    textContentType="emailAddress"
                    returnKeyType="done"
                    onSubmitEditing={submitForm}
                    error={translateAuthValidationMessage(fieldState.error?.message, t)}
                    editable={!isPending}
                  />
                )}
              />
              <AppButton
                variant="primary"
                size="lg"
                fullWidth
                loading={isPending}
                label={
                  isPending ? t('auth.forgotPassword.submitting') : t('auth.forgotPassword.submit')
                }
                onPress={submitForm}
              />
            </View>
          </View>

          <AuthFooterLink
            prompt={t('auth.forgotPassword.rememberedPassword')}
            actionLabel={t('auth.forgotPassword.signInLink')}
            onPress={() => router.replace(ROUTES.AUTH_LOGIN)}
            disabled={isPending}
          />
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
    justifyContent: 'space-between',
  },
});
