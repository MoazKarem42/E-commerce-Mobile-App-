import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/services/query/query-keys';

import { adminSettingsService } from '../services';
import type {
  ResetStoreSettingsResult,
  StoreSettingsDto,
  UpdateStoreSettingsInput,
} from '../types';

export function useUpdateStoreSettingsMutation() {
  const queryClient = useQueryClient();

  return useMutation<StoreSettingsDto, unknown, UpdateStoreSettingsInput>({
    mutationFn: (input) => adminSettingsService.updateStoreSettings(input),
    onSuccess: (updated) => {
      queryClient.setQueryData(queryKeys.content.settings(), updated);
      void queryClient.invalidateQueries({ queryKey: queryKeys.content.settings() });
    },
  });
}

export function useResetStoreSettingsMutation() {
  const queryClient = useQueryClient();

  return useMutation<ResetStoreSettingsResult, unknown, void>({
    mutationFn: () => adminSettingsService.resetStoreSettings(),
    onSuccess: (result) => {
      queryClient.setQueryData(queryKeys.content.settings(), result.settings);
      void queryClient.invalidateQueries({ queryKey: queryKeys.content.settings() });
    },
  });
}
