import { zodResolver } from '@hookform/resolvers/zod';
import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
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
import type { TextInput } from 'react-native';

import { useToast } from '@/hooks/useToast';
import { ROUTES } from '@/navigation/routes';

import { type AddressFormValues, addressSchema } from '../schemas';
import { mapAddressesError } from '../services';
import { useAddressesQuery } from './useAddressesQuery';
import { useCreateAddressMutation, useUpdateAddressMutation } from './useAddressMutations';

type AddressServerField = 'alias' | 'details' | 'phone' | 'city' | 'postalCode';
const ADDRESS_FIELD_NAMES = new Set<AddressServerField>([
  'alias',
  'details',
  'phone',
  'city',
  'postalCode',
]);

function readSingleParam(value: string | string[] | undefined): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  const trimmed = raw?.trim();
  return trimmed ? trimmed : undefined;
}

export interface UseAddressFormResult {
  control: Control<AddressFormValues>;
  isEditMode: boolean;
  isInitialLoading: boolean;
  isNotFound: boolean;
  isError: boolean;
  loadError: unknown;
  isSubmitting: boolean;
  serverError: string | null;
  refs: {
    cityRef: RefObject<ComponentRef<typeof TextInput> | null>;
    postalCodeRef: RefObject<ComponentRef<typeof TextInput> | null>;
    detailsRef: RefObject<ComponentRef<typeof TextInput> | null>;
    phoneRef: RefObject<ComponentRef<typeof TextInput> | null>;
  };
  handlers: {
    clearServerError: () => void;
    handleBack: () => void;
    handleRetry: () => void;
    submitForm: () => void;
  };
}

export function useAddressForm(): UseAddressFormResult {
  const router = useRouter();
  const { t } = useTranslation();
  const { notify } = useToast();

  const params = useLocalSearchParams<{ addressId?: string | string[] }>();
  const addressId = readSingleParam(params.addressId);
  const isEditMode = Boolean(addressId);

  const addressesQuery = useAddressesQuery({ enabled: isEditMode });
  const createMutation = useCreateAddressMutation();
  const updateMutation = useUpdateAddressMutation();

  const cityRef = useRef<ComponentRef<typeof TextInput>>(null);
  const postalCodeRef = useRef<ComponentRef<typeof TextInput>>(null);
  const detailsRef = useRef<ComponentRef<typeof TextInput>>(null);
  const phoneRef = useRef<ComponentRef<typeof TextInput>>(null);
  const syncedAddressIdRef = useRef<string | null>(null);

  const [serverError, setServerError] = useState<string | null>(null);

  const existingAddress = useMemo(() => {
    if (!isEditMode || !addressId || !addressesQuery.data) {
      return undefined;
    }
    return addressesQuery.data.find((item) => item._id === addressId);
  }, [addressId, addressesQuery.data, isEditMode]);

  const { control, handleSubmit, reset, setError } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      alias: '',
      details: '',
      phone: '',
      city: '',
      postalCode: '',
    },
  });

  useEffect(() => {
    if (!isEditMode || !existingAddress) {
      return;
    }
    if (syncedAddressIdRef.current === existingAddress._id) {
      return;
    }
    syncedAddressIdRef.current = existingAddress._id;
    reset({
      alias: existingAddress.alias,
      details: existingAddress.details,
      phone: existingAddress.phone,
      city: existingAddress.city,
      postalCode: existingAddress.postalCode ?? '',
    });
  }, [existingAddress, isEditMode, reset]);

  const isInitialLoading = isEditMode && addressesQuery.isPending && !addressesQuery.data;
  const isError = isEditMode && addressesQuery.isError && !addressesQuery.data;
  const isNotFound =
    isEditMode && !isInitialLoading && !isError && Boolean(addressesQuery.data) && !existingAddress;
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const clearServerError = useCallback(() => {
    setServerError((current) => (current ? null : current));
  }, []);

  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.ADDRESSES as unknown as Href);
  }, [router]);

  const handleRetry = useCallback(() => {
    void addressesQuery.refetch();
  }, [addressesQuery]);

  const onSubmit = useCallback(
    async (values: AddressFormValues) => {
      setServerError(null);

      try {
        if (isEditMode && addressId) {
          await updateMutation.mutateAsync({
            addressId,
            payload: values,
          });
          notify(t('addresses.form.updateSuccess'), { tone: 'success' });
        } else {
          await createMutation.mutateAsync(values);
          notify(t('addresses.form.createSuccess'), { tone: 'success' });
        }
        handleBack();
      } catch (error) {
        const mapped = mapAddressesError(error, t);
        let appliedFieldError = false;

        for (const [field, message] of Object.entries(mapped.fieldErrors)) {
          if (ADDRESS_FIELD_NAMES.has(field as AddressServerField)) {
            setError(field as AddressServerField, { type: 'server', message });
            appliedFieldError = true;
          }
        }

        if (mapped.isDuplicateAlias && !appliedFieldError) {
          setError('alias', { type: 'server', message: mapped.message });
          appliedFieldError = true;
        }

        if (!appliedFieldError) {
          setServerError(mapped.message);
        }
      }
    },
    [addressId, createMutation, handleBack, isEditMode, notify, setError, t, updateMutation],
  );

  const submitForm = useCallback(() => {
    void handleSubmit(onSubmit)();
  }, [handleSubmit, onSubmit]);

  return {
    control,
    isEditMode,
    isInitialLoading,
    isNotFound,
    isError,
    loadError: addressesQuery.error,
    isSubmitting,
    serverError,
    refs: {
      cityRef,
      postalCodeRef,
      detailsRef,
      phoneRef,
    },
    handlers: {
      clearServerError,
      handleBack,
      handleRetry,
      submitForm,
    },
  };
}
