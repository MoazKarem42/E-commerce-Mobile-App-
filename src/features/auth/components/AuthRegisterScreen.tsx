import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import React, { type ComponentRef, useRef, useState } from 'react';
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

import { AppInput } from '@/components/forms/AppInput';
import { PasswordInput } from '@/components/forms/PasswordInput';
import { PhoneInput } from '@/components/forms/PhoneInput';
import { AppButton } from '@/components/ui/AppButton';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useToast } from '@/hooks/useToast';
import { ScreenContainer } from '@/layouts/ScreenContainer';
import { ROUTES } from '@/navigation/routes';
import { useAuthSession } from '@/navigation/useAuthSession';

import { mapAuthApiError, useRegisterMutation } from '../hooks';
import {
  registerFormSchema,
  type RegisterFormValues,
  translateAuthValidationMessage,
} from '../schemas';
import { AuthErrorBanner } from './AuthErrorBanner';
import { AuthFooterLink } from './AuthFooterLink';
import { AuthHeader } from './AuthHeader';
import { AuthIntro } from './AuthIntro';

type RegisterServerField = 'name' | 'email' | 'phone' | 'password';
const REGISTER_FIELD_NAMES = new Set<RegisterServerField>(['name', 'email', 'phone', 'password']);

function getSingleParam(value: string | string[] | undefined): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw && raw.trim().length > 0 ? raw : undefined;
}

export function AuthRegisterScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const { notify } = useToast();
  const { consumePostAuthRedirect } = useAuthSession();
  const registerMutation = useRegisterMutation();
  const params = useLocalSearchParams<{ returnTo?: string | string[] }>();
  const returnTo = getSingleParam(params.returnTo);

  const emailRef = useRef<ComponentRef<typeof TextInput>>(null);
  const phoneRef = useRef<ComponentRef<typeof TextInput>>(null);
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);
  const confirmPasswordRef = useRef<ComponentRef<typeof TextInput>>(null);

  const [serverError, setServerError] = useState<string | null>(null);
  const [deactivatedMessage, setDeactivatedMessage] = useState<string | null>(null);

  const { control, handleSubmit, setError } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
    },
  });

  const isPending = registerMutation.isPending;

  const clearBannerErrors = () => {
    if (serverError) {
      setServerError(null);
    }
    if (deactivatedMessage) {
      setDeactivatedMessage(null);
    }
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.AUTH_LOGIN);
  };

  const handleGoToLogin = () => {
    if (returnTo) {
      router.replace({ pathname: ROUTES.AUTH_LOGIN, params: { returnTo } });
      return;
    }
    router.replace(ROUTES.AUTH_LOGIN);
  };

  const onSubmit = async (values: RegisterFormValues) => {
    clearBannerErrors();

    try {
      await registerMutation.mutateAsync({
        name: values.name,
        email: values.email,
        phone: values.phone,
        password: values.password,
      });
      notify(t('auth.toasts.registerSuccess'), { tone: 'success' });
      router.replace(consumePostAuthRedirect(returnTo));
    } catch (error) {
      const mapped = mapAuthApiError(error, t, 'register');
      let appliedFieldError = false;

      for (const [field, message] of Object.entries(mapped.fieldErrors)) {
        if (REGISTER_FIELD_NAMES.has(field as RegisterServerField)) {
          setError(field as RegisterServerField, { type: 'server', message });
          appliedFieldError = true;
        }
      }

      if (mapped.isDeactivated) {
        setDeactivatedMessage(mapped.message);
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
      <AuthHeader mode="brand" onBackPress={handleBack} />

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
                      clearBannerErrors();
                      onChange(text);
                    }}
                    onBlur={onBlur}
                    autoCapitalize="words"
                    autoComplete="name"
                    textContentType="name"
                    returnKeyType="next"
                    onSubmitEditing={() => emailRef.current?.focus()}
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
                    ref={emailRef}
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
                    onSubmitEditing={() => phoneRef.current?.focus()}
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
                    ref={phoneRef}
                    label={t('auth.fields.phoneLabel')}
                    labelColor="textPrimary"
                    placeholder={t('auth.fields.phonePlaceholder')}
                    helperText={t('auth.fields.phoneHelper')}
                    value={value}
                    onChangeText={(text) => {
                      clearBannerErrors();
                      onChange(text);
                    }}
                    onBlur={onBlur}
                    maxLength={11}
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
                    placeholder={t('auth.fields.createPasswordPlaceholder')}
                    helperText={t('auth.fields.passwordHelper')}
                    value={value}
                    onChangeText={(text) => {
                      clearBannerErrors();
                      onChange(text);
                    }}
                    onBlur={onBlur}
                    forceLTR
                    showPasswordLabel={t('auth.a11y.showPassword')}
                    hidePasswordLabel={t('auth.a11y.hidePassword')}
                    autoComplete="new-password"
                    textContentType="newPassword"
                    returnKeyType="next"
                    onSubmitEditing={() => confirmPasswordRef.current?.focus()}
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
                    ref={confirmPasswordRef}
                    label={t('auth.fields.confirmPasswordLabel')}
                    labelColor="textPrimary"
                    placeholder={t('auth.fields.confirmPasswordPlaceholder')}
                    value={value}
                    onChangeText={(text) => {
                      clearBannerErrors();
                      onChange(text);
                    }}
                    onBlur={onBlur}
                    forceLTR
                    showPasswordLabel={t('auth.a11y.showPassword')}
                    hidePasswordLabel={t('auth.a11y.hidePassword')}
                    autoComplete="new-password"
                    textContentType="newPassword"
                    returnKeyType="done"
                    onSubmitEditing={() => {
                      void handleSubmit(onSubmit)();
                    }}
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
                  onPress={() => {
                    void handleSubmit(onSubmit)();
                  }}
                />
              </View>
            </View>
          </View>

          <AuthFooterLink
            prompt={t('auth.register.hasAccount')}
            actionLabel={t('auth.register.signInLink')}
            onPress={handleGoToLogin}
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
