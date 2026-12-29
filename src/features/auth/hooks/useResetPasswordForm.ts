import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { type ComponentRef, type RefObject, useCallback, useEffect, useRef, useState } from 'react';
import { type Control, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { type TextInput } from 'react-native';

import { useToast } from '@/hooks/useToast';
import { ROUTES } from '@/navigation/routes';

import { resetPasswordFormSchema, type ResetPasswordFormValues } from '../schemas';
import { mapAuthApiError } from './auth-error-mapper';
import { useResetPasswordMutation } from './useResetPasswordMutation';

function normalizeEmailParam(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;
  return (raw ?? '').trim().toLowerCase();
}

export interface UseResetPasswordFormResult {
  email: string;
  control: Control<ResetPasswordFormValues>;
  isPending: boolean;
  serverError: string | null;
  refs: {
    confirmRef: RefObject<ComponentRef<typeof TextInput> | null>;
  };
  handlers: {
    handleBack: () => void;
    handleBackToSignIn: () => void;
    focusConfirmPassword: () => void;
    handleFieldChange: (
      field: keyof ResetPasswordFormValues,
      text: string,
      hasError: boolean,
      onChange: (value: string) => void,
    ) => void;
    submitForm: () => void;
  };
}

export function useResetPasswordForm(): UseResetPasswordFormResult {
  const { t } = useTranslation();
  const { notify } = useToast();
  const router = useRouter();
  const params = useLocalSearchParams();
  const email = normalizeEmailParam(params.email);

  const resetPasswordMutation = useResetPasswordMutation();
  const confirmRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const { control, handleSubmit, setError, clearErrors } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordFormSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  useEffect(() => {
    if (!email) {
      router.replace(ROUTES.AUTH_FORGOT_PASSWORD);
    }
  }, [email, router]);

  const handleBackToSignIn = useCallback(() => {
    router.dismissTo(ROUTES.AUTH_LOGIN);
  }, [router]);

  const isPending = resetPasswordMutation.isPending;

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.AUTH_FORGOT_PASSWORD);
  };

  const focusConfirmPassword = () => {
    confirmRef.current?.focus();
  };

  const handleFieldChange = (
    field: keyof ResetPasswordFormValues,
    text: string,
    hasError: boolean,
    onChange: (value: string) => void,
  ) => {
    if (serverError) {
      setServerError(null);
    }
    if (hasError) {
      clearErrors(field);
    }
    onChange(text);
  };

  const onSubmit = async (values: ResetPasswordFormValues) => {
    setServerError(null);

    try {
      await resetPasswordMutation.mutateAsync({ email, password: values.password });
      notify(t('auth.toasts.passwordResetSuccess'), { tone: 'success' });
      handleBackToSignIn();
    } catch (error) {
      const mapped = mapAuthApiError(error, t, 'resetPassword');
      if (mapped.fieldErrors.password) {
        setError('password', { type: 'server', message: mapped.fieldErrors.password });
      }
      setServerError(mapped.message);
    }
  };

  const submitForm = () => {
    void handleSubmit(onSubmit)();
  };

  return {
    email,
    control,
    isPending,
    serverError,
    refs: {
      confirmRef,
    },
    handlers: {
      handleBack,
      handleBackToSignIn,
      focusConfirmPassword,
      handleFieldChange,
      submitForm,
    },
  };
}
