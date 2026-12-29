import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { type Control, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { useToast } from '@/hooks/useToast';
import { ROUTES } from '@/navigation/routes';

import { forgotPasswordFormSchema, type ForgotPasswordFormValues } from '../schemas';
import { mapAuthApiError } from './auth-error-mapper';
import { useForgotPasswordMutation } from './useForgotPasswordMutation';

export interface UseForgotPasswordFormResult {
  control: Control<ForgotPasswordFormValues>;
  isPending: boolean;
  serverError: string | null;
  isDeactivated: boolean;
  handlers: {
    handleBack: () => void;
    handleGoToLogin: () => void;
    handleEmailChange: (text: string, hasError: boolean, onChange: (value: string) => void) => void;
    submitForm: () => void;
  };
}

export function useForgotPasswordForm(): UseForgotPasswordFormResult {
  const { t } = useTranslation();
  const { notify } = useToast();
  const router = useRouter();
  const forgotPasswordMutation = useForgotPasswordMutation();

  const [serverError, setServerError] = useState<string | null>(null);
  const [isDeactivated, setIsDeactivated] = useState(false);

  const { control, handleSubmit, setError, clearErrors } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordFormSchema),
    defaultValues: { email: '' },
  });

  const isPending = forgotPasswordMutation.isPending;

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.AUTH_LOGIN);
  };

  const handleGoToLogin = () => {
    router.replace(ROUTES.AUTH_LOGIN);
  };

  const handleEmailChange = (
    text: string,
    hasError: boolean,
    onChange: (value: string) => void,
  ) => {
    if (serverError) {
      setServerError(null);
      setIsDeactivated(false);
    }
    if (hasError) {
      clearErrors('email');
    }
    onChange(text);
  };

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setServerError(null);
    setIsDeactivated(false);

    const normalizedEmail = values.email.trim().toLowerCase();

    try {
      await forgotPasswordMutation.mutateAsync({ email: normalizedEmail });
      notify(t('auth.toasts.otpSent'), { tone: 'success' });
      router.push({
        pathname: ROUTES.AUTH_OTP,
        params: { email: normalizedEmail },
      });
    } catch (error) {
      const mapped = mapAuthApiError(error, t, 'forgotPassword');
      if (mapped.fieldErrors.email) {
        setError('email', { type: 'server', message: mapped.fieldErrors.email });
      }
      setIsDeactivated(mapped.isDeactivated);
      setServerError(mapped.message);
    }
  };

  const submitForm = () => {
    void handleSubmit(onSubmit)();
  };

  return {
    control,
    isPending,
    serverError,
    isDeactivated,
    handlers: {
      handleBack,
      handleGoToLogin,
      handleEmailChange,
      submitForm,
    },
  };
}
