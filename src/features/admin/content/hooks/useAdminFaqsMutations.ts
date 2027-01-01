import { useMutation, type UseMutationResult, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/services/query/query-keys';

import { adminContentService } from '../services';
import type { AdminFaqInput, FaqDto } from '../types';

export interface UpdateAdminFaqVariables {
  id: string;
  input: Partial<AdminFaqInput>;
}

export interface ReorderAdminFaqsVariables {
  firstId: string;
  firstOrder: number;
  secondId: string;
  secondOrder: number;
}

export function useCreateAdminFaqMutation(): UseMutationResult<FaqDto, unknown, AdminFaqInput> {
  const queryClient = useQueryClient();

  return useMutation<FaqDto, unknown, AdminFaqInput>({
    mutationFn: (payload) => adminContentService.createFaq(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.content.faqs() });
    },
  });
}

export function useUpdateAdminFaqMutation(): UseMutationResult<
  FaqDto,
  unknown,
  UpdateAdminFaqVariables
> {
  const queryClient = useQueryClient();

  return useMutation<FaqDto, unknown, UpdateAdminFaqVariables>({
    mutationFn: ({ id, input }) => adminContentService.updateFaq(id, input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.content.faqs() });
    },
  });
}

export function useReorderAdminFaqsMutation(): UseMutationResult<
  [FaqDto, FaqDto],
  unknown,
  ReorderAdminFaqsVariables
> {
  const queryClient = useQueryClient();

  return useMutation<[FaqDto, FaqDto], unknown, ReorderAdminFaqsVariables>({
    mutationFn: ({ firstId, firstOrder, secondId, secondOrder }) =>
      Promise.all([
        adminContentService.updateFaq(firstId, { order: firstOrder }),
        adminContentService.updateFaq(secondId, { order: secondOrder }),
      ]),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.content.faqs() });
    },
  });
}

export function useDeleteAdminFaqMutation(): UseMutationResult<void, unknown, string> {
  const queryClient = useQueryClient();

  return useMutation<void, unknown, string>({
    mutationFn: (id) => adminContentService.deleteFaq(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.content.faqs() });
    },
  });
}
