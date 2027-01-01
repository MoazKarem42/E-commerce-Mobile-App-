import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { type ComponentRef, useCallback, useEffect, useRef, useState } from 'react';
import { type Control, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { TextInput } from 'react-native';

import { mapAdminError } from '@/features/admin/shared';
import { useToast } from '@/hooks/useToast';
import { ROUTES } from '@/navigation/routes';

import { STORE_SETTINGS_EMPTY_VALUES } from '../constants';
import { type AdminStoreSettingsFormValues, adminStoreSettingsSchema } from '../schemas';
import type { StoreSettingsDto } from '../types';
import {
  useResetStoreSettingsMutation,
  useUpdateStoreSettingsMutation,
} from './useAdminStoreSettingsMutations';
import { useAdminStoreSettingsQuery } from './useAdminStoreSettingsQuery';

const SETTINGS_FIELD_NAMES = new Set<keyof AdminStoreSettingsFormValues>([
  'email',
  'phone',
  'address',
  'storeDays',
  'workingHours',
]);

function toFormValues(settings: StoreSettingsDto): AdminStoreSettingsFormValues {
  return {
    email: settings.email ?? '',
    phone: settings.phone ?? '',
    address: settings.address ?? '',
    storeDays: settings.storeDays ?? '',
    workingHours: settings.workingHours ?? '',
  };
}

export interface UseAdminStoreSettingsScreenResult {
  control: Control<AdminStoreSettingsFormValues>;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  isRefreshing: boolean;
  isDirty: boolean;
  isSaving: boolean;
  isResetting: boolean;
  isBusy: boolean;
  isResetDialogVisible: boolean;
  serverError: string | null;
  refs: {
    phoneRef: React.RefObject<ComponentRef<typeof TextInput> | null>;
    addressRef: React.RefObject<ComponentRef<typeof TextInput> | null>;
    storeDaysRef: React.RefObject<ComponentRef<typeof TextInput> | null>;
    workingHoursRef: React.RefObject<ComponentRef<typeof TextInput> | null>;
  };
  handlers: {
    clearServerError: () => void;
    onBack: () => void;
    onRetry: () => void;
    onRefresh: () => void;
    onFocusPhone: () => void;
    onFocusAddress: () => void;
    onFocusStoreDays: () => void;
    onFocusWorkingHours: () => void;
    onSubmit: () => void;
    onOpenResetDialog: () => void;
    onCancelResetDialog: () => void;
    onConfirmReset: () => void;
  };
}

export function useAdminStoreSettingsScreen(): UseAdminStoreSettingsScreenResult {
  const router = useRouter();
  const { t } = useTranslation();
  const { notify } = useToast();

  const settingsQuery = useAdminStoreSettingsQuery();
  const updateMutation = useUpdateStoreSettingsMutation();
  const resetMutation = useResetStoreSettingsMutation();

  const [serverError, setServerError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isResetDialogVisible, setIsResetDialogVisible] = useState(false);
  const hydratedRef = useRef(false);

  const phoneRef = useRef<ComponentRef<typeof TextInput> | null>(null);
  const addressRef = useRef<ComponentRef<typeof TextInput> | null>(null);
  const storeDaysRef = useRef<ComponentRef<typeof TextInput> | null>(null);
  const workingHoursRef = useRef<ComponentRef<typeof TextInput> | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { isDirty },
  } = useForm<AdminStoreSettingsFormValues>({
    resolver: zodResolver(adminStoreSettingsSchema),
    defaultValues: STORE_SETTINGS_EMPTY_VALUES,
  });

  useEffect(() => {
    const data = settingsQuery.data;
    if (!data) {
      return;
    }
    if (!hydratedRef.current || !isDirty) {
      reset(toFormValues(data));
      hydratedRef.current = true;
    }
  }, [isDirty, reset, settingsQuery.data]);

  const isLoading = settingsQuery.isLoading && !settingsQuery.data;
  const isError = settingsQuery.isError && !settingsQuery.data;
  const isSaving = updateMutation.isPending;
  const isResetting = resetMutation.isPending;
  const isBusy = isSaving || isResetting;

  const clearServerError = useCallback(() => {
    setServerError((current) => (current ? null : current));
  }, []);

  const onBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.ADMIN_SETTINGS);
  }, [router]);

  const onRetry = useCallback(() => {
    void settingsQuery.refetch();
  }, [settingsQuery]);

  const onRefresh = useCallback(() => {
    setIsRefreshing(true);
    void settingsQuery
      .refetch()
      .then((result) => {
        if (result.data) {
          reset(toFormValues(result.data));
          hydratedRef.current = true;
          setServerError(null);
        }
      })
      .finally(() => {
        setIsRefreshing(false);
      });
  }, [reset, settingsQuery]);

  const onFocusPhone = useCallback(() => {
    phoneRef.current?.focus();
  }, []);

  const onFocusAddress = useCallback(() => {
    addressRef.current?.focus();
  }, []);

  const onFocusStoreDays = useCallback(() => {
    storeDaysRef.current?.focus();
  }, []);

  const onFocusWorkingHours = useCallback(() => {
    workingHoursRef.current?.focus();
  }, []);

  const submitValues = useCallback(
    async (values: AdminStoreSettingsFormValues) => {
      setServerError(null);
      try {
        const updated = await updateMutation.mutateAsync(values);
        reset(toFormValues(updated));
        hydratedRef.current = true;
        notify(t('admin.settings.store.toasts.updated'), { tone: 'success' });
      } catch (error) {
        const mapped = mapAdminError(error, t);
        let appliedFieldError = false;

        for (const [field, message] of Object.entries(mapped.fieldErrors)) {
          if (SETTINGS_FIELD_NAMES.has(field as keyof AdminStoreSettingsFormValues)) {
            setError(field as keyof AdminStoreSettingsFormValues, {
              type: 'server',
              message,
            });
            appliedFieldError = true;
          }
        }

        if (!appliedFieldError) {
          setServerError(mapped.message);
        }
        notify(mapped.message, { tone: 'error' });
      }
    },
    [notify, reset, setError, t, updateMutation],
  );

  const onSubmit = useCallback(() => {
    if (!isDirty || isBusy) {
      return;
    }
    void handleSubmit(submitValues)();
  }, [handleSubmit, isBusy, isDirty, submitValues]);

  const onOpenResetDialog = useCallback(() => {
    if (isBusy) {
      return;
    }
    setIsResetDialogVisible(true);
  }, [isBusy]);

  const onCancelResetDialog = useCallback(() => {
    if (isResetting) {
      return;
    }
    setIsResetDialogVisible(false);
  }, [isResetting]);

  const onConfirmReset = useCallback(() => {
    setServerError(null);
    void resetMutation
      .mutateAsync()
      .then((result) => {
        reset(toFormValues(result.settings));
        hydratedRef.current = true;
        setIsResetDialogVisible(false);
        notify(t('admin.settings.store.toasts.reset'), { tone: 'success' });
      })
      .catch((error) => {
        const mapped = mapAdminError(error, t);
        setIsResetDialogVisible(false);
        setServerError(mapped.message);
        notify(mapped.message, { tone: 'error' });
      });
  }, [notify, reset, resetMutation, t]);

  return {
    control,
    isLoading,
    isError,
    error: settingsQuery.error,
    isRefreshing,
    isDirty,
    isSaving,
    isResetting,
    isBusy,
    isResetDialogVisible,
    serverError,
    refs: {
      phoneRef,
      addressRef,
      storeDaysRef,
      workingHoursRef,
    },
    handlers: {
      clearServerError,
      onBack,
      onRetry,
      onRefresh,
      onFocusPhone,
      onFocusAddress,
      onFocusStoreDays,
      onFocusWorkingHours,
      onSubmit,
      onOpenResetDialog,
      onCancelResetDialog,
      onConfirmReset,
    },
  };
}
