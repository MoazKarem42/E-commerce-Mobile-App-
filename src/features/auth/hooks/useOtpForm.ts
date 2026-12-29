import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { type Control, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { useToast } from '@/hooks/useToast';
import { ROUTES } from '@/navigation/routes';

import { otpFormSchema, type OtpFormValues } from '../schemas';
import { mapAuthApiError } from './auth-error-mapper';
import { useForgotPasswordMutation } from './useForgotPasswordMutation';
import { useVerifyOtpMutation } from './useVerifyOtpMutation';

function normalizeEmailParam(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;
  return (raw ?? '').trim().toLowerCase();
}

export interface UseOtpFormResult {
  email: string;
  control: Control<OtpFormValues>;
  isVerifying: boolean;
  isResending: boolean;
  serverError: string | null;
  handlers: {
    handleBack: () => void;
    handleChangeEmail: () => void;
    handleOtpChange: (code: string, hasError: boolean, onChange: (value: string) => void) => void;
    handleResend: () => Promise<void>;
    submitForm: () => void;
  };
}

export function useOtpForm(): UseOtpFormResult {
  const { t } = useTranslation();
  const { notify } = useToast();
  const router = useRouter();
  const params = useLocalSearchParams();
  const email = normalizeEmailParam(params.email);

  const verifyOtpMutation = useVerifyOtpMutation();
  const forgotPasswordMutation = useForgotPasswordMutation();

  const [serverError, setServerError] = useState<string | null>(null);

  const { control, handleSubmit, setError, clearErrors, setValue } = useForm<OtpFormValues>({
    resolver: zodResolver(otpFormSchema),
    defaultValues: { otp: '' },
  });

  useEffect(() => {
    if (!email) {
      router.replace(ROUTES.AUTH_FORGOT_PASSWORD);
    }
  }, [email, router]);

  const isVerifying = verifyOtpMutation.isPending;
  const isResending = forgotPasswordMutation.isPending;

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.AUTH_FORGOT_PASSWORD);
  };

  const handleChangeEmail = () => {
    router.replace(ROUTES.AUTH_FORGOT_PASSWORD);
  };

  const handleOtpChange = (code: string, hasError: boolean, onChange: (value: string) => void) => {
    if (serverError) {
      setServerError(null);
    }
    if (hasError) {
      clearErrors('otp');
    }
    onChange(code);
  };

  const handleResend = async () => {
    setServerError(null);
    setValue('otp', '');
    clearErrors('otp');

    try {
      await forgotPasswordMutation.mutateAsync({ email });
      notify(t('auth.toasts.otpResent'), { tone: 'success' });
    } catch (error) {
      const mapped = mapAuthApiError(error, t, 'forgotPassword');
      setServerError(mapped.message);
      throw error;
    }
  };

  const onSubmit = async (values: OtpFormValues) => {
    setServerError(null);

    try {
      await verifyOtpMutation.mutateAsync({ email, otp: values.otp.trim() });
      notify(t('auth.toasts.otpVerified'), { tone: 'success' });
      router.push({
        pathname: ROUTES.AUTH_RESET_PASSWORD,
        params: { email },
      });
    } catch (error) {
      const mapped = mapAuthApiError(error, t, 'otp');
      setValue('otp', '', { shouldValidate: false });
      setError('otp', { type: 'server', message: mapped.fieldErrors.otp ?? mapped.message });
      setServerError(mapped.message);
    }
  };

  const submitForm = () => {
    void handleSubmit(onSubmit)();
  };

  return {
    email,
    control,
    isVerifying,
    isResending,
    serverError,
    handlers: {
      handleBack,
      handleChangeEmail,
      handleOtpChange,
      handleResend,
      submitForm,
    },
  };
}
