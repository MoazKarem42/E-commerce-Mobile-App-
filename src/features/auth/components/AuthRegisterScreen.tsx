import React from 'react';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';

import { AppInput } from '@/components/forms/AppInput';
import { PasswordInput } from '@/components/forms/PasswordInput';
import { PhoneInput } from '@/components/forms/PhoneInput';
import { AppButton } from '@/components/ui/AppButton';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { useRegisterForm } from '../hooks/useRegisterForm';
import { translateAuthValidationMessage } from '../schemas';
import { AuthErrorBanner } from './AuthErrorBanner';
import { AuthFooterLink } from './AuthFooterLink';
import { AuthHeader } from './AuthHeader';
import { AuthIntro } from './AuthIntro';

export function AuthRegisterScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const { control, isPending, serverError, deactivatedMessage, refs, handlers } = useRegisterForm();

  return (
    <ScreenContainer
      scroll={false}
      padded={false}
      backgroundVariant="secondary"
      edges={['top', 'bottom']}
    >
      <AuthHeader mode="brand" onBackPress={handlers.handleBack} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingHorizontal: theme.spacing.lg,
              paddingTop: theme.spacing.xxl,
              paddingBottom: theme.spacing.lg,
              gap: theme.spacing.xl,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={{ gap: theme.spacing.xl }}>
            <AuthIntro title={t('auth.register.title')} subtitle={t('auth.register.subtitle')} />

            {deactivatedMessage ? (
              <AuthErrorBanner
                tone="danger"
                title={t('auth.deactivatedBannerTitle')}
                message={deactivatedMessage}
              />
            ) : (
              <AuthErrorBanner tone="danger" message={serverError} />
            )}

            <View style={{ gap: theme.spacing.lg }}>
              <Controller
                control={control}
                name="name"
                render={({ field: { onChange, onBlur, value }, fieldState }) => (
                  <AppInput
                    label={t('auth.fields.fullNameLabel')}
                    labelColor="textPrimary"
                    placeholder={t('auth.fields.fullNamePlaceholder')}
                    helperText={t('auth.fields.fullNameHelper')}
                    value={value}
                    onChangeText={(text) => {
                      handlers.clearBannerErrors();
                      onChange(text);
                    }}
                    onBlur={onBlur}
                    autoCapitalize="words"
                    autoComplete="name"
                    textContentType="name"
                    returnKeyType="next"
                    onSubmitEditing={() => refs.emailRef.current?.focus()}
                    editable={!isPending}
                    error={translateAuthValidationMessage(fieldState.error?.message, t)}
                  />
                )}
              />

              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value }, fieldState }) => (
                  <AppInput
                    ref={refs.emailRef}
                    label={t('auth.fields.emailLabel')}
                    labelColor="textPrimary"
                    placeholder={t('auth.fields.emailPlaceholder')}
                    value={value}
                    onChangeText={(text) => {
                      handlers.clearBannerErrors();
                      onChange(text);
                    }}
                    onBlur={onBlur}
                    forceLTR
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="email"
                    textContentType="emailAddress"
                    returnKeyType="next"
                    onSubmitEditing={() => refs.phoneRef.current?.focus()}
                    editable={!isPending}
                    error={translateAuthValidationMessage(fieldState.error?.message, t)}
                  />
                )}
              />

              <Controller
                control={control}
                name="phone"
                render={({ field: { onChange, onBlur, value }, fieldState }) => (
                  <PhoneInput
                    ref={refs.phoneRef}
                    label={t('auth.fields.phoneLabel')}
                    labelColor="textPrimary"
                    placeholder={t('auth.fields.phonePlaceholder')}
                    helperText={t('auth.fields.phoneHelper')}
                    value={value}
                    onChangeText={(text) => {
                      handlers.clearBannerErrors();
                      onChange(text);
                    }}
                    onBlur={onBlur}
                    maxLength={11}
                    returnKeyType="next"
                    onSubmitEditing={() => refs.passwordRef.current?.focus()}
                    editable={!isPending}
                    error={translateAuthValidationMessage(fieldState.error?.message, t)}
                  />
                )}
              />

              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, onBlur, value }, fieldState }) => (
                  <PasswordInput
                    ref={refs.passwordRef}
                    label={t('auth.fields.passwordLabel')}
                    labelColor="textPrimary"
                    placeholder={t('auth.fields.createPasswordPlaceholder')}
                    helperText={t('auth.fields.passwordHelper')}
                    value={value}
                    onChangeText={(text) => {
                      handlers.clearBannerErrors();
                      onChange(text);
                    }}
                    onBlur={onBlur}
                    forceLTR
                    showPasswordLabel={t('auth.a11y.showPassword')}
                    hidePasswordLabel={t('auth.a11y.hidePassword')}
                    autoComplete="new-password"
                    textContentType="newPassword"
                    returnKeyType="next"
                    onSubmitEditing={() => refs.confirmPasswordRef.current?.focus()}
                    editable={!isPending}
                    error={translateAuthValidationMessage(fieldState.error?.message, t)}
                  />
                )}
              />

              <Controller
                control={control}
                name="confirmPassword"
                render={({ field: { onChange, onBlur, value }, fieldState }) => (
                  <PasswordInput
                    ref={refs.confirmPasswordRef}
                    label={t('auth.fields.confirmPasswordLabel')}
                    labelColor="textPrimary"
                    placeholder={t('auth.fields.confirmPasswordPlaceholder')}
                    value={value}
                    onChangeText={(text) => {
                      handlers.clearBannerErrors();
                      onChange(text);
                    }}
                    onBlur={onBlur}
                    forceLTR
                    showPasswordLabel={t('auth.a11y.showPassword')}
                    hidePasswordLabel={t('auth.a11y.hidePassword')}
                    autoComplete="new-password"
                    textContentType="newPassword"
                    returnKeyType="done"
                    onSubmitEditing={handlers.submitForm}
                    editable={!isPending}
                    error={translateAuthValidationMessage(fieldState.error?.message, t)}
                  />
                )}
              />

              <View style={{ paddingTop: theme.spacing.xs }}>
                <AppButton
                  variant="primary"
                  size="lg"
                  fullWidth
                  loading={isPending}
                  label={isPending ? t('auth.register.submitting') : t('auth.register.submit')}
                  onPress={handlers.submitForm}
                />
              </View>
            </View>
          </View>

          <AuthFooterLink
            prompt={t('auth.register.hasAccount')}
            actionLabel={t('auth.register.signInLink')}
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
