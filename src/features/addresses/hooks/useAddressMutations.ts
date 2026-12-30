import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/services/query/query-keys';

import { createAddress, deleteAddress, updateAddress } from '../services';
import type { UpdateAddressVariables } from '../types';

function invalidateAddressRelatedQueries(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: queryKeys.addresses.all });
  void queryClient.invalidateQueries({ queryKey: queryKeys.profile.all });
}

export function useCreateAddressMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createAddress,
    onSuccess: () => {
      invalidateAddressRelatedQueries(queryClient);
    },
  });
}

export function useUpdateAddressMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ addressId, payload }: UpdateAddressVariables) =>
      updateAddress(addressId, payload),
    onSuccess: () => {
      invalidateAddressRelatedQueries(queryClient);
    },
  });
}

export function useDeleteAddressMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteAddress,
    onSuccess: () => {
      invalidateAddressRelatedQueries(queryClient);
    },
  });
}
