import { Info } from 'lucide-react-native';
import React from 'react';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { AppInput } from '@/components/forms/AppInput';
import { PasswordInput } from '@/components/forms/PasswordInput';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { useLoginForm } from '../hooks/useLoginForm';
import { translateAuthValidationMessage } from '../schemas';
import { AuthErrorBanner } from './AuthErrorBanner';
import { AuthFooterLink } from './AuthFooterLink';
import { AuthHeader } from './AuthHeader';
import { AuthIntro } from './AuthIntro';
import { LanguageTogglePill } from './LanguageTogglePill';

export function AuthLoginScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const { control, isPending, serverError, deactivatedMessage, refs, handlers } = useLoginForm();

  return (
    <ScreenContainer
      scroll={false}
      padded={false}
      backgroundVariant="secondary"
      edges={['top', 'bottom']}
    >
      <AuthHeader
        mode="brand"
        onBackPress={handlers.handleBack}
        rightSlot={<LanguageTogglePill disabled={isPending} />}
      />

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
              paddingTop: theme.spacing.xxxl,
              paddingBottom: theme.spacing.lg,
              gap: theme.spacing.xxl,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={{ gap: theme.spacing.xxl }}>
            <AuthIntro title={t('auth.login.title')} subtitle={t('auth.login.subtitle')} />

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
                name="email"
                render={({ field: { onChange, onBlur, value }, fieldState }) => (
                  <AppInput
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
                    labelAction={
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={t('auth.login.forgotPassword')}
                        disabled={isPending}
                        hitSlop={theme.sizing.hitSlop.md}
                        onPress={handlers.handleGoToForgotPassword}
                        style={({ pressed }) => ({
                          opacity: isPending ? 0.5 : pressed ? 0.7 : 1,
                        })}
                      >
                        <AppText variant="label" color="accentText">
                          {t('auth.login.forgotPassword')}
                        </AppText>
                      </Pressable>
                    }
                    placeholder={t('auth.fields.passwordPlaceholder')}
                    value={value}
                    onChangeText={(text) => {
                      handlers.clearBannerErrors();
                      onChange(text);
                    }}
                    onBlur={onBlur}
                    forceLTR
                    showPasswordLabel={t('auth.a11y.showPassword')}
                    hidePasswordLabel={t('auth.a11y.hidePassword')}
                    autoComplete="password"
                    textContentType="password"
                    returnKeyType="done"
                    onSubmitEditing={handlers.submitForm}
                    editable={!isPending}
                    error={translateAuthValidationMessage(fieldState.error?.message, t)}
                  />
                )}
              />

              <View style={{ gap: theme.spacing.md, paddingTop: theme.spacing.xs }}>
                <AppButton
                  variant="primary"
                  size="lg"
                  fullWidth
                  loading={isPending}
                  label={isPending ? t('auth.login.submitting') : t('auth.login.submit')}
                  onPress={handlers.submitForm}
                />

                <AppButton
                  variant="secondary"
                  size="lg"
                  fullWidth
                  disabled={isPending}
                  label={t('auth.login.continueAsGuest')}
                  onPress={handlers.handleContinueAsGuest}
                />
              </View>
            </View>

            <AppCard variant="surface" padding="md" bordered>
              <View style={[styles.noticeRow, { gap: theme.spacing.md }]}>
                <Info
                  size={theme.sizing.iconSize.lg}
                  color={theme.colors.textSecondary}
                  strokeWidth={1.75}
                />
                <AppText variant="bodySmall" color="textSecondary" style={styles.flex}>
                  {t('auth.login.guestNotice')}
                </AppText>
              </View>
            </AppCard>
          </View>

          <AuthFooterLink
            prompt={t('auth.login.noAccount')}
            actionLabel={t('auth.login.createAccountLink')}
            onPress={handlers.handleGoToRegister}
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
  noticeRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
});
