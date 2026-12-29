import React from 'react';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';

import { AppInput } from '@/components/forms/AppInput';
import { AppButton } from '@/components/ui/AppButton';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { useForgotPasswordForm } from '../hooks/useForgotPasswordForm';
import { translateAuthValidationMessage } from '../schemas';
import { AuthErrorBanner } from './AuthErrorBanner';
import { AuthFooterLink } from './AuthFooterLink';
import { AuthHeader } from './AuthHeader';
import { AuthIntro } from './AuthIntro';
import { AuthStepIndicator } from './AuthStepIndicator';

export function AuthForgotPasswordScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const { control, isPending, serverError, isDeactivated, handlers } = useForgotPasswordForm();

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
                    onChangeText={(text) =>
                      handlers.handleEmailChange(text, Boolean(fieldState.error), field.onChange)
                    }
                    onBlur={field.onBlur}
                    forceLTR
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="email"
                    textContentType="emailAddress"
                    returnKeyType="done"
                    onSubmitEditing={handlers.submitForm}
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
                onPress={handlers.submitForm}
              />
            </View>
          </View>

          <AuthFooterLink
            prompt={t('auth.forgotPassword.rememberedPassword')}
            actionLabel={t('auth.forgotPassword.signInLink')}
            onPress={handlers.handleGoToLogin}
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
