import { useMutation, type UseMutationResult, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/services/query/query-keys';

import { adminContentService } from '../services';
import type { AdminContactMessageDto, AdminUpdateContactPayload } from '../types';

export interface UpdateAdminContactVariables {
  id: string;
  input: AdminUpdateContactPayload;
}

export function useUpdateAdminContactMutation(): UseMutationResult<
  AdminContactMessageDto,
  unknown,
  UpdateAdminContactVariables
> {
  const queryClient = useQueryClient();

  return useMutation<AdminContactMessageDto, unknown, UpdateAdminContactVariables>({
    mutationFn: ({ id, input }) => adminContentService.updateContact(id, input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.contacts.all() }),
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.counts() }),
      ]);
    },
  });
}

export function useDeleteAdminContactMutation(): UseMutationResult<void, unknown, string> {
  const queryClient = useQueryClient();

  return useMutation<void, unknown, string>({
    mutationFn: (id) => adminContentService.deleteContact(id),
    onSuccess: async (_data, id) => {
      queryClient.removeQueries({ queryKey: queryKeys.admin.contacts.detail(id) });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.contacts.lists() }),
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.counts() }),
      ]);
    },
  });
}
