import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { type ComponentRef, type RefObject, useRef, useState } from 'react';
import { type Control, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { TextInput } from 'react-native';

import { useToast } from '@/hooks/useToast';
import { ROUTES } from '@/navigation/routes';
import { useAuthSession } from '@/navigation/useAuthSession';

import { loginFormSchema, type LoginFormValues } from '../schemas';
import { mapAuthApiError } from './auth-error-mapper';
import { useLoginMutation } from './useLoginMutation';

const LOGIN_FIELD_NAMES = new Set<keyof LoginFormValues>(['email', 'password']);

function getSingleParam(value: string | string[] | undefined): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw && raw.trim().length > 0 ? raw : undefined;
}

export interface UseLoginFormResult {
  control: Control<LoginFormValues>;
  isPending: boolean;
  serverError: string | null;
  deactivatedMessage: string | null;
  refs: {
    passwordRef: RefObject<ComponentRef<typeof TextInput> | null>;
  };
  handlers: {
    clearBannerErrors: () => void;
    handleBack: () => void;
    handleGoToForgotPassword: () => void;
    handleContinueAsGuest: () => void;
    handleGoToRegister: () => void;
    submitForm: () => void;
  };
}

export function useLoginForm(): UseLoginFormResult {
  const router = useRouter();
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
  const deactivatedMessage = isInlineDeactivated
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

  const handleGoToForgotPassword = () => {
    router.push(ROUTES.AUTH_FORGOT_PASSWORD);
  };

  const handleContinueAsGuest = () => {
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

  const submitForm = () => {
    void handleSubmit(onSubmit)();
  };

  return {
    control,
    isPending,
    serverError,
    deactivatedMessage,
    refs: {
      passwordRef,
    },
    handlers: {
      clearBannerErrors,
      handleBack,
      handleGoToForgotPassword,
      handleContinueAsGuest,
      handleGoToRegister,
      submitForm,
    },
  };
}
