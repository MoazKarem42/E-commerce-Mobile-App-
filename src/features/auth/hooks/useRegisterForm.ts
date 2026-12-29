import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { type ComponentRef, type RefObject, useRef, useState } from 'react';
import { type Control, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { TextInput } from 'react-native';

import { useToast } from '@/hooks/useToast';
import { ROUTES } from '@/navigation/routes';
import { useAuthSession } from '@/navigation/useAuthSession';

import { registerFormSchema, type RegisterFormValues } from '../schemas';
import { mapAuthApiError } from './auth-error-mapper';
import { useRegisterMutation } from './useRegisterMutation';

type RegisterServerField = 'name' | 'email' | 'phone' | 'password';
const REGISTER_FIELD_NAMES = new Set<RegisterServerField>(['name', 'email', 'phone', 'password']);

function getSingleParam(value: string | string[] | undefined): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw && raw.trim().length > 0 ? raw : undefined;
}

export interface UseRegisterFormResult {
  control: Control<RegisterFormValues>;
  isPending: boolean;
  serverError: string | null;
  deactivatedMessage: string | null;
  refs: {
    emailRef: RefObject<ComponentRef<typeof TextInput> | null>;
    phoneRef: RefObject<ComponentRef<typeof TextInput> | null>;
    passwordRef: RefObject<ComponentRef<typeof TextInput> | null>;
    confirmPasswordRef: RefObject<ComponentRef<typeof TextInput> | null>;
  };
  handlers: {
    clearBannerErrors: () => void;
    handleBack: () => void;
    handleGoToLogin: () => void;
    submitForm: () => void;
  };
}

export function useRegisterForm(): UseRegisterFormResult {
  const router = useRouter();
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
  const [isInlineDeactivated, setIsInlineDeactivated] = useState(false);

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
  const deactivatedMessage = isInlineDeactivated ? t('auth.errors.accountDeactivated') : null;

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
      emailRef,
      phoneRef,
      passwordRef,
      confirmPasswordRef,
    },
    handlers: {
      clearBannerErrors,
      handleBack,
      handleGoToLogin,
      submitForm,
    },
  };
}
