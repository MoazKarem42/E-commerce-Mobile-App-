import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { type ComponentRef, type RefObject, useCallback, useRef, useState } from 'react';
import { type Control, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { TextInput } from 'react-native';

import { useToast } from '@/hooks/useToast';
import { ROUTES } from '@/navigation/routes';

import { type ChangePasswordFormValues, changePasswordSchema } from '../schemas';
import { mapProfileApiError } from '../services';
import { useChangePasswordMutation } from './useProfileMutations';

const CHANGE_PASSWORD_FIELDS = new Set<keyof ChangePasswordFormValues>([
  'password',
  'newPassword',
  'confirmPassword',
]);

export interface UseChangePasswordFormResult {
  control: Control<ChangePasswordFormValues>;
  isPending: boolean;
  serverError: string | null;
  refs: {
    newPasswordRef: RefObject<ComponentRef<typeof TextInput> | null>;
    confirmPasswordRef: RefObject<ComponentRef<typeof TextInput> | null>;
  };
  handlers: {
    clearServerError: () => void;
    handleBack: () => void;
    submitForm: () => void;
  };
}

export function useChangePasswordForm(): UseChangePasswordFormResult {
  const router = useRouter();
  const { t } = useTranslation();
  const { notify } = useToast();

  const changePasswordMutation = useChangePasswordMutation();

  const newPasswordRef = useRef<ComponentRef<typeof TextInput>>(null);
  const confirmPasswordRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const { control, handleSubmit, setError } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      password: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const clearServerError = useCallback(() => {
    if (serverError) {
      setServerError(null);
    }
  }, [serverError]);

  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.PROFILE);
  }, [router]);

  const onSubmit = useCallback(
    async (values: ChangePasswordFormValues) => {
      setServerError(null);
      try {
        await changePasswordMutation.mutateAsync({
          password: values.password,
          newPassword: values.newPassword,
        });
        notify(t('profile.password.success'), { tone: 'success' });
        handleBack();
      } catch (error) {
        const mapped = mapProfileApiError(error, t, 'changePassword');
        let appliedFieldError = false;

        for (const [field, message] of Object.entries(mapped.fieldErrors)) {
          if (CHANGE_PASSWORD_FIELDS.has(field as keyof ChangePasswordFormValues)) {
            setError(field as keyof ChangePasswordFormValues, { type: 'server', message });
            appliedFieldError = true;
          }
        }

        if (!appliedFieldError || mapped.isInvalidCurrentPassword) {
          setServerError(mapped.message);
        }
      }
    },
    [changePasswordMutation, handleBack, notify, setError, t],
  );

  const submitForm = useCallback(() => {
    void handleSubmit(onSubmit)();
  }, [handleSubmit, onSubmit]);

  return {
    control,
    isPending: changePasswordMutation.isPending,
    serverError,
    refs: {
      newPasswordRef,
      confirmPasswordRef,
    },
    handlers: {
      clearServerError,
      handleBack,
      submitForm,
    },
  };
}
