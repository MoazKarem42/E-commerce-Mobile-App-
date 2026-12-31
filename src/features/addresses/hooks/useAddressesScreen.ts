import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useToast } from '@/hooks/useToast';
import { ROUTES } from '@/navigation/routes';

import { formatAddressLine } from '../constants';
import { mapAddressesError } from '../services';
import type { AddressDto } from '../types';
import { useAddressesQuery } from './useAddressesQuery';
import { useDeleteAddressMutation } from './useAddressMutations';

export interface AddressCardViewModel {
  id: string;
  alias: string;
  phone: string;
  addressLine: string;
}

export function useAddressesScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { notify } = useToast();

  const addressesQuery = useAddressesQuery();
  const deleteMutation = useDeleteAddressMutation();

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [addressToDeleteId, setAddressToDeleteId] = useState<string | null>(null);
  const [isFormSheetVisible, setIsFormSheetVisible] = useState(false);
  const [editingAddress, setEditingAddress] = useState<AddressDto | null>(null);

  const addresses = useMemo(() => addressesQuery.data ?? [], [addressesQuery.data]);

  const addressCards = useMemo<AddressCardViewModel[]>(
    () =>
      addresses.map((address) => ({
        id: address._id,
        alias: address.alias,
        phone: address.phone,
        addressLine: formatAddressLine(address),
      })),
    [addresses],
  );

  const isInitialLoading = addressesQuery.isPending && !addressesQuery.data;
  const isError = addressesQuery.isError && !addressesQuery.data;
  const isEmpty = !isInitialLoading && !isError && addresses.length === 0;

  const errorMessage = useMemo(
    () => (addressesQuery.error ? mapAddressesError(addressesQuery.error, t).message : undefined),
    [addressesQuery.error, t],
  );

  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.PROFILE);
  }, [router]);

  const handleAdd = useCallback(() => {
    setEditingAddress(null);
    setIsFormSheetVisible(true);
  }, []);

  const handleEdit = useCallback(
    (addressId: string) => {
      const target = addresses.find((item) => item._id === addressId) ?? null;
      if (!target) {
        return;
      }
      setEditingAddress(target);
      setIsFormSheetVisible(true);
    },
    [addresses],
  );

  const handleCloseFormSheet = useCallback(() => {
    setIsFormSheetVisible(false);
  }, []);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await addressesQuery.refetch();
    } finally {
      setIsRefreshing(false);
    }
  }, [addressesQuery]);

  const handleRetry = useCallback(() => {
    void addressesQuery.refetch();
  }, [addressesQuery]);

  const handleOpenDelete = useCallback((addressId: string) => {
    setAddressToDeleteId(addressId);
  }, []);

  const handleCloseDelete = useCallback(() => {
    if (deleteMutation.isPending) {
      return;
    }
    setAddressToDeleteId(null);
  }, [deleteMutation.isPending]);

  const handleConfirmDelete = useCallback(async () => {
    if (!addressToDeleteId) {
      return;
    }
    try {
      await deleteMutation.mutateAsync(addressToDeleteId);
      setAddressToDeleteId(null);
      notify(t('addresses.deleteSuccess'), { tone: 'success' });
    } catch (error) {
      const mapped = mapAddressesError(error, t);
      notify(mapped.message, { tone: 'error' });
    }
  }, [addressToDeleteId, deleteMutation, notify, t]);

  return {
    addressCards,
    isInitialLoading,
    isError,
    isEmpty,
    error: addressesQuery.error,
    errorMessage,
    isRefreshing,
    isFormSheetVisible,
    editingAddress,
    isDeleteDialogVisible: Boolean(addressToDeleteId),
    isDeleting: deleteMutation.isPending,
    handlers: {
      handleBack,
      handleAdd,
      handleEdit,
      handleCloseFormSheet,
      handleRefresh,
      handleRetry,
      handleOpenDelete,
      handleCloseDelete,
      handleConfirmDelete,
    },
  };
}
