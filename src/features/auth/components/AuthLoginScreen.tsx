import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { Info } from 'lucide-react-native';
import React, { type ComponentRef, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  type TextInput,
  View,
} from 'react-native';

import { AppInput } from '@/components/forms/AppInput';
import { PasswordInput } from '@/components/forms/PasswordInput';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useToast } from '@/hooks/useToast';
import { ScreenContainer } from '@/layouts/ScreenContainer';
import { ROUTES } from '@/navigation/routes';
import { useAuthSession } from '@/navigation/useAuthSession';

import { mapAuthApiError, useLoginMutation } from '../hooks';
import { loginFormSchema, type LoginFormValues, translateAuthValidationMessage } from '../schemas';
import { AuthErrorBanner } from './AuthErrorBanner';
import { AuthFooterLink } from './AuthFooterLink';
import { AuthHeader } from './AuthHeader';
import { AuthIntro } from './AuthIntro';
import { LanguageTogglePill } from './LanguageTogglePill';

const LOGIN_FIELD_NAMES = new Set<keyof LoginFormValues>(['email', 'password']);

function getSingleParam(value: string | string[] | undefined): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw && raw.trim().length > 0 ? raw : undefined;
}

export function AuthLoginScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const { notify } = useToast();
  const { isDeactivated, clearDeactivationMessage, consumePostAuthRedirect } = useAuthSession();
  const loginMutation = useLoginMutation();
  const params = useLocalSearchParams<{ returnTo?: string | string[] }>();
  const returnTo = getSingleParam(params.returnTo);

  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isInlineDeactivated, setIsInlineDeactivated] = useState(false);

  const { control, handleSubmit, setError } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const isPending = loginMutation.isPending;
  const activeDeactivatedMessage = isInlineDeactivated
    ? t('auth.errors.accountDeactivated')
    : isDeactivated
      ? t('auth.deactivatedBannerBody')
      : null;

  const clearBannerErrors = () => {
    if (serverError) {
      setServerError(null);
    }
    if (isInlineDeactivated) {
      setIsInlineDeactivated(false);
    }
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.HOME);
  };

  const handleGoToRegister = () => {
    if (returnTo) {
      router.push({ pathname: ROUTES.AUTH_REGISTER, params: { returnTo } });
      return;
    }
    router.push(ROUTES.AUTH_REGISTER);
  };

  const onSubmit = async (values: LoginFormValues) => {
    clearBannerErrors();
    if (isDeactivated) {
      clearDeactivationMessage();
    }

    try {
      await loginMutation.mutateAsync(values);
      notify(t('auth.toasts.loginSuccess'), { tone: 'success' });
      router.replace(consumePostAuthRedirect(returnTo));
    } catch (error) {
      const mapped = mapAuthApiError(error, t, 'login');
      let appliedFieldError = false;

      for (const [field, message] of Object.entries(mapped.fieldErrors)) {
        if (LOGIN_FIELD_NAMES.has(field as keyof LoginFormValues)) {
          setError(field as keyof LoginFormValues, { type: 'server', message });
          appliedFieldError = true;
        }
      }

      if (mapped.isDeactivated) {
        setIsInlineDeactivated(true);
      } else if (!appliedFieldError) {
        setServerError(mapped.message);
      }
    }
  };

  return (
    <ScreenContainer
      scroll={false}
      padded={false}
      backgroundVariant="secondary"
      edges={['top', 'bottom']}
    >
      <AuthHeader
        mode="brand"
        onBackPress={handleBack}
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

            {activeDeactivatedMessage ? (
              <AuthErrorBanner
                tone="danger"
                title={t('auth.deactivatedBannerTitle')}
                message={activeDeactivatedMessage}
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
                      clearBannerErrors();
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
                    onSubmitEditing={() => passwordRef.current?.focus()}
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
                    ref={passwordRef}
                    label={t('auth.fields.passwordLabel')}
                    labelColor="textPrimary"
                    labelAction={
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={t('auth.login.forgotPassword')}
                        disabled={isPending}
                        hitSlop={theme.sizing.hitSlop.md}
                        onPress={() => router.push(ROUTES.AUTH_FORGOT_PASSWORD)}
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
                      clearBannerErrors();
                      onChange(text);
                    }}
                    onBlur={onBlur}
                    forceLTR
                    showPasswordLabel={t('auth.a11y.showPassword')}
                    hidePasswordLabel={t('auth.a11y.hidePassword')}
                    autoComplete="password"
                    textContentType="password"
                    returnKeyType="done"
                    onSubmitEditing={() => {
                      void handleSubmit(onSubmit)();
                    }}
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
                  onPress={() => {
                    void handleSubmit(onSubmit)();
                  }}
                />

                <AppButton
                  variant="secondary"
                  size="lg"
                  fullWidth
                  disabled={isPending}
                  label={t('auth.login.continueAsGuest')}
                  onPress={() => router.replace(ROUTES.HOME)}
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
            onPress={handleGoToRegister}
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
