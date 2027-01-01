import { useMutation, type UseMutationResult, useQueryClient } from '@tanstack/react-query';

import { useCurrentUserQuery } from '@/features/auth';
import { queryKeys } from '@/services/query/query-keys';

import { adminCustomersService } from '../services';
import type { AuthUser, UpdateAdminCustomerInput, UpdateAdminCustomerRoleInput } from '../types';

export interface UpdateAdminCustomerVariables {
  id: string;
  input: UpdateAdminCustomerInput;
}

export interface UpdateAdminCustomerRoleVariables {
  id: string;
  input: UpdateAdminCustomerRoleInput;
}

export function useUpdateAdminCustomerMutation(): UseMutationResult<
  AuthUser,
  unknown,
  UpdateAdminCustomerVariables
> {
  const queryClient = useQueryClient();
  const { data: currentUser } = useCurrentUserQuery();

  return useMutation<AuthUser, unknown, UpdateAdminCustomerVariables>({
    mutationFn: ({ id, input }) => adminCustomersService.updateProfile(id, input),
    onSuccess: async (_data, variables) => {
      const invalidations: Promise<void>[] = [
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.users.all() }),
        queryClient.invalidateQueries({ queryKey: queryKeys.orders.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.reviews.all }),
      ];

      if (currentUser?._id === variables.id) {
        invalidations.push(queryClient.invalidateQueries({ queryKey: queryKeys.profile.all }));
      }

      await Promise.all(invalidations);
    },
  });
}

export function useUpdateAdminCustomerRoleMutation(): UseMutationResult<
  AuthUser,
  unknown,
  UpdateAdminCustomerRoleVariables
> {
  const queryClient = useQueryClient();

  return useMutation<AuthUser, unknown, UpdateAdminCustomerRoleVariables>({
    mutationFn: ({ id, input }) => adminCustomersService.updateRole(id, input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.admin.users.all() });
    },
  });
}

export function useDeleteAdminCustomerMutation(): UseMutationResult<void, unknown, string> {
  const queryClient = useQueryClient();

  return useMutation<void, unknown, string>({
    mutationFn: (id) => adminCustomersService.remove(id),
    onSuccess: async (_data, id) => {
      // Remove detail cache before invalidating all user queries so the unmounting screen does not refetch a 404.
      queryClient.removeQueries({ queryKey: queryKeys.admin.users.detail(id) });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.users.all() }),
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.counts() }),
      ]);
    },
  });
}
