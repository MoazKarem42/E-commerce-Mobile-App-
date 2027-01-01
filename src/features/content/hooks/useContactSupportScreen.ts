import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  type ComponentRef,
  type RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { type Control, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Linking, type TextInput } from 'react-native';

import { useCurrentUserQuery } from '@/features/auth';
import { useToast } from '@/hooks/useToast';
import { ROUTES } from '@/navigation/routes';
import { queryKeys } from '@/services/query/query-keys';

import { contactFormSchema, type ContactFormValues } from '../schemas';
import { mapContentApiError } from '../services';
import type { StoreSettingsDto } from '../types';
import { useContactMutation } from './useContactMutation';
import { useStoreSettingsQuery } from './useStoreSettingsQuery';

const CONTACT_FORM_FIELDS = new Set<keyof ContactFormValues>([
  'name',
  'email',
  'phone',
  'subject',
  'message',
]);

export interface UseContactSupportScreenResult {
  control: Control<ContactFormValues>;
  settings: StoreSettingsDto | undefined;
  isSettingsLoading: boolean;
  isSettingsError: boolean;
  settingsError: unknown;
  isSubmitting: boolean;
  serverError: string | null;
  submittedMessage: string | null;
  refs: {
    emailRef: RefObject<ComponentRef<typeof TextInput> | null>;
    phoneRef: RefObject<ComponentRef<typeof TextInput> | null>;
    subjectRef: RefObject<ComponentRef<typeof TextInput> | null>;
    messageRef: RefObject<ComponentRef<typeof TextInput> | null>;
  };
  handlers: {
    clearServerError: () => void;
    handleBack: () => void;
    handleRetrySettings: () => void;
    handleEmailPress: () => void;
    handlePhonePress: () => void;
    handleSendAnother: () => void;
    submitForm: () => void;
  };
}

export function useContactSupportScreen(): UseContactSupportScreenResult {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { notify } = useToast();
  const { subject: subjectParam } = useLocalSearchParams<{ subject?: string | string[] }>();

  const initialSubject = useMemo(() => {
    const raw = Array.isArray(subjectParam) ? subjectParam[0] : subjectParam;
    return raw?.trim() ?? '';
  }, [subjectParam]);

  const currentUserQuery = useCurrentUserQuery();
  const settingsQuery = useStoreSettingsQuery();
  const contactMutation = useContactMutation();

  const emailRef = useRef<ComponentRef<typeof TextInput>>(null);
  const phoneRef = useRef<ComponentRef<typeof TextInput>>(null);
  const subjectRef = useRef<ComponentRef<typeof TextInput>>(null);
  const messageRef = useRef<ComponentRef<typeof TextInput>>(null);
  const hasPrefilledUserRef = useRef(false);

  const [serverError, setServerError] = useState<string | null>(null);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  const user = currentUserQuery.data;
  const settings = settingsQuery.data;

  const { control, handleSubmit, reset, setError, setValue, formState } =
    useForm<ContactFormValues>({
      resolver: zodResolver(contactFormSchema),
      defaultValues: {
        name: user?.name ?? '',
        email: user?.email ?? '',
        phone: user?.phone ?? '',
        subject: initialSubject,
        message: '',
      },
    });

  useEffect(() => {
    if (!user || hasPrefilledUserRef.current) {
      return;
    }
    hasPrefilledUserRef.current = true;

    if (!formState.dirtyFields.name && user.name) {
      setValue('name', user.name, { shouldDirty: false });
    }
    if (!formState.dirtyFields.email && user.email) {
      setValue('email', user.email, { shouldDirty: false });
    }
    if (!formState.dirtyFields.phone && user.phone) {
      setValue('phone', user.phone, { shouldDirty: false });
    }
  }, [
    formState.dirtyFields.email,
    formState.dirtyFields.name,
    formState.dirtyFields.phone,
    setValue,
    user,
  ]);

  useEffect(() => {
    if (initialSubject && !formState.dirtyFields.subject) {
      setValue('subject', initialSubject, { shouldDirty: false });
    }
  }, [formState.dirtyFields.subject, initialSubject, setValue]);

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

  const handleRetrySettings = useCallback(() => {
    void settingsQuery.refetch();
  }, [settingsQuery]);

  const handleEmailPress = useCallback(() => {
    const email = settings?.email?.trim();
    if (!email) {
      return;
    }
    void Linking.openURL(`mailto:${email}`).catch(() => {});
  }, [settings?.email]);

  const handlePhonePress = useCallback(() => {
    const phone = settings?.phone?.trim();
    if (!phone) {
      return;
    }
    const dialable = phone.replace(/[^\d+]/g, '');
    if (!dialable) {
      return;
    }
    void Linking.openURL(`tel:${dialable}`).catch(() => {});
  }, [settings?.phone]);

  const handleSendAnother = useCallback(() => {
    setSubmittedMessage(null);
    setServerError(null);
    subjectRef.current?.focus();
  }, []);

  const onSubmit = useCallback(
    async (values: ContactFormValues) => {
      setServerError(null);
      setSubmittedMessage(null);

      try {
        const result = await contactMutation.mutateAsync({
          name: values.name.trim(),
          email: values.email.trim(),
          phone: values.phone.trim() || undefined,
          subject: values.subject.trim() || undefined,
          message: values.message.trim(),
        });

        const confirmationMessage = result.message || t('content.contact.successToast');
        setSubmittedMessage(confirmationMessage);
        notify(t('content.contact.successToast'), { tone: 'success' });

        await Promise.all([
          queryClient.invalidateQueries({ queryKey: queryKeys.admin.contacts.lists() }),
          queryClient.invalidateQueries({ queryKey: queryKeys.admin.counts() }),
        ]);

        reset({
          name: user?.name ?? values.name.trim(),
          email: user?.email ?? values.email.trim(),
          phone: user?.phone ?? values.phone.trim(),
          subject: '',
          message: '',
        });
      } catch (error) {
        const mapped = mapContentApiError(error, t);
        let appliedFieldError = false;

        for (const [field, message] of Object.entries(mapped.fieldErrors)) {
          if (CONTACT_FORM_FIELDS.has(field as keyof ContactFormValues)) {
            setError(field as keyof ContactFormValues, { type: 'server', message });
            appliedFieldError = true;
          }
        }

        if (!appliedFieldError) {
          setServerError(mapped.message);
        }
      }
    },
    [contactMutation, notify, queryClient, reset, setError, t, user],
  );

  const submitForm = useCallback(() => {
    void handleSubmit(onSubmit)();
  }, [handleSubmit, onSubmit]);

  return {
    control,
    settings,
    isSettingsLoading: settingsQuery.isPending && !settings,
    isSettingsError: settingsQuery.isError && !settings,
    settingsError: settingsQuery.error,
    isSubmitting: contactMutation.isPending,
    serverError,
    submittedMessage,
    refs: {
      emailRef,
      phoneRef,
      subjectRef,
      messageRef,
    },
    handlers: {
      clearServerError,
      handleBack,
      handleRetrySettings,
      handleEmailPress,
      handlePhonePress,
      handleSendAnother,
      submitForm,
    },
  };
}
