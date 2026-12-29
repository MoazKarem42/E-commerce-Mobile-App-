import React from 'react';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { AUTH_LIMITS } from '../constants';
import { useOtpForm } from '../hooks/useOtpForm';
import { translateAuthValidationMessage } from '../schemas';
import { AuthErrorBanner } from './AuthErrorBanner';
import { AuthHeader } from './AuthHeader';
import { AuthIntro } from './AuthIntro';
import { AuthStepIndicator } from './AuthStepIndicator';
import { OtpCodeInput } from './OtpCodeInput';
import { ResendCodeTimer } from './ResendCodeTimer';

export function AuthOtpScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const { email, control, isVerifying, isResending, serverError, handlers } = useOtpForm();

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
        title={t('auth.otp.headerTitle')}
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
                    onChange={(code) =>
                      handlers.handleOtpChange(code, Boolean(fieldState.error), field.onChange)
                    }
                    error={translateAuthValidationMessage(fieldState.error?.message, t)}
                    disabled={isVerifying}
                    autoFocus
                  />
                )}
              />

              <ResendCodeTimer
                expirySeconds={AUTH_LIMITS.OTP_EXPIRY_SECONDS}
                cooldownSeconds={AUTH_LIMITS.OTP_RESEND_COOLDOWN_SECONDS}
                onResend={handlers.handleResend}
                isResending={isResending}
              />

              <View style={{ gap: theme.spacing.md }}>
                <AppButton
                  variant="primary"
                  size="lg"
                  fullWidth
                  loading={isVerifying}
                  disabled={isVerifying || isResending}
                  label={isVerifying ? t('auth.otp.submitting') : t('auth.otp.submit')}
                  onPress={handlers.submitForm}
                />
                <AppButton
                  variant="secondary"
                  size="lg"
                  fullWidth
                  disabled={isVerifying}
                  label={t('auth.otp.changeEmail')}
                  onPress={handlers.handleChangeEmail}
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
