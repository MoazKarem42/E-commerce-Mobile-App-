import { zodResolver } from '@hookform/resolvers/zod';
import { type ComponentRef, type RefObject, useCallback, useEffect, useRef, useState } from 'react';
import { type Control, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { TextInput } from 'react-native';

import { useToast } from '@/hooks/useToast';

import { type AddressFormValues, addressSchema } from '../schemas';
import { mapAddressesError } from '../services';
import type { AddressDto } from '../types';
import { useCreateAddressMutation, useUpdateAddressMutation } from './useAddressMutations';

type AddressServerField = 'alias' | 'details' | 'phone' | 'city' | 'postalCode';
const ADDRESS_FIELD_NAMES = new Set<AddressServerField>([
  'alias',
  'details',
  'phone',
  'city',
  'postalCode',
]);

export interface UseAddressFormOptions {
  visible: boolean;
  address: AddressDto | null;
  onClose: () => void;
  onSaved?: (saved: AddressDto) => void;
}

export interface UseAddressFormResult {
  control: Control<AddressFormValues>;
  isEditMode: boolean;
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
    handleClose: () => void;
    submitForm: () => void;
  };
}

function toFormValues(address: AddressDto | null): AddressFormValues {
  if (!address) {
    return {
      alias: '',
      details: '',
      phone: '',
      city: '',
      postalCode: '',
    };
  }
  return {
    alias: address.alias,
    details: address.details,
    phone: address.phone,
    city: address.city,
    postalCode: address.postalCode ?? '',
  };
}

export function useAddressForm({
  visible,
  address,
  onClose,
  onSaved,
}: UseAddressFormOptions): UseAddressFormResult {
  const { t } = useTranslation();
  const { notify } = useToast();

  const createMutation = useCreateAddressMutation();
  const updateMutation = useUpdateAddressMutation();

  const cityRef = useRef<ComponentRef<typeof TextInput>>(null);
  const postalCodeRef = useRef<ComponentRef<typeof TextInput>>(null);
  const detailsRef = useRef<ComponentRef<typeof TextInput>>(null);
  const phoneRef = useRef<ComponentRef<typeof TextInput>>(null);

  const sessionKey = visible ? `open:${address?._id ?? 'new'}` : 'closed';
  const [serverErrorState, setServerErrorState] = useState<{
    sessionKey: string;
    message: string;
  } | null>(null);
  const serverError =
    serverErrorState && serverErrorState.sessionKey === sessionKey
      ? serverErrorState.message
      : null;

  const isEditMode = Boolean(address);
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const { control, handleSubmit, reset, setError } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: toFormValues(address),
  });

  useEffect(() => {
    if (!visible) {
      return;
    }
    reset(toFormValues(address));
  }, [address, reset, visible]);

  const clearServerError = useCallback(() => {
    setServerErrorState((current) => (current ? null : current));
  }, []);

  const handleClose = useCallback(() => {
    if (isSubmitting) {
      return;
    }
    setServerErrorState(null);
    onClose();
  }, [isSubmitting, onClose]);

  const onSubmit = useCallback(
    async (values: AddressFormValues) => {
      setServerErrorState(null);

      try {
        let saved: AddressDto;
        if (address) {
          saved = await updateMutation.mutateAsync({
            addressId: address._id,
            payload: values,
          });
          notify(t('addresses.form.updateSuccess'), { tone: 'success' });
        } else {
          saved = await createMutation.mutateAsync(values);
          notify(t('addresses.form.createSuccess'), { tone: 'success' });
        }
        onSaved?.(saved);
        onClose();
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
          setServerErrorState({ sessionKey, message: mapped.message });
        }
      }
    },
    [address, createMutation, notify, onClose, onSaved, sessionKey, setError, t, updateMutation],
  );

  const submitForm = useCallback(() => {
    void handleSubmit(onSubmit)();
  }, [handleSubmit, onSubmit]);

  return {
    control,
    isEditMode,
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
      handleClose,
      submitForm,
    },
  };
}
