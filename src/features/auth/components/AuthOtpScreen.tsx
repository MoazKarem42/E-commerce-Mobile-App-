import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useToast } from '@/hooks/useToast';
import { ScreenContainer } from '@/layouts/ScreenContainer';
import { ROUTES } from '@/navigation/routes';

import { AUTH_LIMITS } from '../constants';
import { mapAuthApiError, useForgotPasswordMutation, useVerifyOtpMutation } from '../hooks';
import { otpFormSchema, type OtpFormValues, translateAuthValidationMessage } from '../schemas';
import { AuthErrorBanner } from './AuthErrorBanner';
import { AuthHeader } from './AuthHeader';
import { AuthIntro } from './AuthIntro';
import { AuthStepIndicator } from './AuthStepIndicator';
import { OtpCodeInput } from './OtpCodeInput';
import { ResendCodeTimer } from './ResendCodeTimer';

function normalizeEmailParam(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;
  return (raw ?? '').trim().toLowerCase();
}

export function AuthOtpScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const { notify } = useToast();
  const params = useLocalSearchParams();
  const email = normalizeEmailParam(params.email);

  const verifyOtpMutation = useVerifyOtpMutation();
  const forgotPasswordMutation = useForgotPasswordMutation();

  const [serverError, setServerError] = useState<string | null>(null);

  const { control, handleSubmit, setError, clearErrors, setValue } = useForm<OtpFormValues>({
    resolver: zodResolver(otpFormSchema),
    defaultValues: { otp: '' },
  });

  useEffect(() => {
    if (!email) {
      router.replace(ROUTES.AUTH_FORGOT_PASSWORD);
    }
  }, [email]);

  if (!email) {
    return null;
  }

  const isVerifying = verifyOtpMutation.isPending;

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.AUTH_FORGOT_PASSWORD);
  };

  const handleResend = async () => {
    setServerError(null);
    setValue('otp', '');
    clearErrors('otp');

    try {
      await forgotPasswordMutation.mutateAsync({ email });
      notify(t('auth.toasts.otpResent'), { tone: 'success' });
    } catch (error) {
      const mapped = mapAuthApiError(error, t, 'forgotPassword');
      setServerError(mapped.message);
      throw error;
    }
  };

  const onSubmit = async (values: OtpFormValues) => {
    setServerError(null);

    try {
      await verifyOtpMutation.mutateAsync({ email, otp: values.otp.trim() });
      notify(t('auth.toasts.otpVerified'), { tone: 'success' });
      router.push({
        pathname: ROUTES.AUTH_RESET_PASSWORD,
        params: { email },
      });
    } catch (error) {
      const mapped = mapAuthApiError(error, t, 'otp');
      setValue('otp', '', { shouldValidate: false });
      setError('otp', { type: 'server', message: mapped.fieldErrors.otp ?? mapped.message });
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
      <AuthHeader mode="title" title={t('auth.otp.headerTitle')} onBackPress={handleBack} />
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
            <AuthStepIndicator currentStep={2} />
            <AuthIntro
              title={t('auth.otp.title')}
              subtitle={
                <AppText variant="body" color="textSecondary">
                  {t('auth.otp.subtitlePrefix')}
                  <AppText variant="body" color="textPrimary" style={styles.ltrEmail}>
                    {'\u2066'}
                    {email}
                    {'\u2069'}
                  </AppText>
                  {t('auth.otp.subtitleSuffix')}
                </AppText>
              }
            />
            <AuthErrorBanner tone="danger" message={serverError} />
            <View style={{ gap: theme.spacing.xl }}>
              <Controller
                control={control}
                name="otp"
                render={({ field, fieldState }) => (
                  <OtpCodeInput
                    label={t('auth.fields.verificationCodeLabel')}
                    value={field.value}
                    onChange={(code) => {
                      if (serverError) {
                        setServerError(null);
                      }
                      if (fieldState.error) {
                        clearErrors('otp');
                      }
                      field.onChange(code);
                    }}
                    error={translateAuthValidationMessage(fieldState.error?.message, t)}
                    disabled={isVerifying}
                    autoFocus
                  />
                )}
              />

              <ResendCodeTimer
                expirySeconds={AUTH_LIMITS.OTP_EXPIRY_SECONDS}
                cooldownSeconds={AUTH_LIMITS.OTP_RESEND_COOLDOWN_SECONDS}
                onResend={handleResend}
                isResending={forgotPasswordMutation.isPending}
              />

              <View style={{ gap: theme.spacing.md }}>
                <AppButton
                  variant="primary"
                  size="lg"
                  fullWidth
                  loading={isVerifying}
                  disabled={isVerifying || forgotPasswordMutation.isPending}
                  label={isVerifying ? t('auth.otp.submitting') : t('auth.otp.submit')}
                  onPress={submitForm}
                />
                <AppButton
                  variant="secondary"
                  size="lg"
                  fullWidth
                  disabled={isVerifying}
                  label={t('auth.otp.changeEmail')}
                  onPress={() => router.replace(ROUTES.AUTH_FORGOT_PASSWORD)}
                />
              </View>
            </View>
          </View>

          <AppText variant="bodySmall" color="textMuted" align="center">
            {t('auth.otp.spamHint')}
          </AppText>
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
  ltrEmail: {
    writingDirection: 'ltr',
  },
});
