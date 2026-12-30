import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { AuthUser } from '@/features/auth';
import { useAuthSession } from '@/navigation/useAuthSession';
import { queryKeys } from '@/services/query/query-keys';
import type { ApiMessageData } from '@/types/api';

import { profileService } from '../services';
import type { ChangePasswordPayload, UpdateProfilePayload } from '../types';

export function useUpdateProfileMutation() {
  const queryClient = useQueryClient();

  return useMutation<AuthUser, unknown, UpdateProfilePayload>({
    mutationFn: (payload) => profileService.updateProfile(payload),
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(queryKeys.profile.all, updatedUser);
      void queryClient.invalidateQueries({ queryKey: queryKeys.profile.all });
    },
  });
}

export function useChangePasswordMutation() {
  return useMutation<ApiMessageData, unknown, ChangePasswordPayload>({
    mutationFn: (payload) => profileService.changePassword(payload),
  });
}

export function useDeactivateAccountMutation() {
  const { logoutLocally } = useAuthSession();

  return useMutation<ApiMessageData, unknown, void>({
    mutationFn: () => profileService.deactivateAccount(),
    onSuccess: async () => {
      await logoutLocally();
    },
  });
}
