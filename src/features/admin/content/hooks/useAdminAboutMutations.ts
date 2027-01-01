import { useMutation, type UseMutationResult, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/services/query/query-keys';

import { adminContentService } from '../services';
import type { AboutSectionDto, AdminAboutSectionInput } from '../types';

export interface UpdateAdminAboutVariables {
  id: string;
  input: Partial<AdminAboutSectionInput>;
}

export function useCreateAdminAboutMutation(): UseMutationResult<
  AboutSectionDto,
  unknown,
  AdminAboutSectionInput
> {
  const queryClient = useQueryClient();

  return useMutation<AboutSectionDto, unknown, AdminAboutSectionInput>({
    mutationFn: (payload) => adminContentService.createAboutSection(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.content.about() });
    },
  });
}

export function useUpdateAdminAboutMutation(): UseMutationResult<
  AboutSectionDto,
  unknown,
  UpdateAdminAboutVariables
> {
  const queryClient = useQueryClient();

  return useMutation<AboutSectionDto, unknown, UpdateAdminAboutVariables>({
    mutationFn: ({ id, input }) => adminContentService.updateAboutSection(id, input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.content.about() });
    },
  });
}

export function useReplaceAllAboutMutation(): UseMutationResult<
  AboutSectionDto[],
  unknown,
  AdminAboutSectionInput[]
> {
  const queryClient = useQueryClient();

  return useMutation<AboutSectionDto[], unknown, AdminAboutSectionInput[]>({
    mutationFn: (sections) => adminContentService.replaceAllAboutSections(sections),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.content.about() });
    },
  });
}

export function useDeleteAdminAboutMutation(): UseMutationResult<void, unknown, string> {
  const queryClient = useQueryClient();

  return useMutation<void, unknown, string>({
    mutationFn: (id) => adminContentService.deleteAboutSection(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.content.about() });
    },
  });
}
