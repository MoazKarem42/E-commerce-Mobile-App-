import { useMutation, type UseMutationResult, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/services/query/query-keys';

import { adminBrandsService } from '../services';
import type { BrandDto, CreateAdminBrandInput, UpdateAdminBrandInput } from '../types';

export interface UpdateAdminBrandVariables {
  id: string;
  input: UpdateAdminBrandInput;
}

export function useCreateAdminBrandMutation(): UseMutationResult<
  BrandDto,
  unknown,
  CreateAdminBrandInput
> {
  const queryClient = useQueryClient();

  return useMutation<BrandDto, unknown, CreateAdminBrandInput>({
    mutationFn: (input) => adminBrandsService.create(input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.brands.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.counts() }),
      ]);
    },
  });
}

export function useUpdateAdminBrandMutation(): UseMutationResult<
  BrandDto,
  unknown,
  UpdateAdminBrandVariables
> {
  const queryClient = useQueryClient();

  return useMutation<BrandDto, unknown, UpdateAdminBrandVariables>({
    mutationFn: ({ id, input }) => adminBrandsService.update(id, input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.brands.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.products.details() }),
      ]);
    },
  });
}

export function useDeleteAdminBrandMutation(): UseMutationResult<void, unknown, string> {
  const queryClient = useQueryClient();

  return useMutation<void, unknown, string>({
    mutationFn: (id) => adminBrandsService.remove(id),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.brands.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.products.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.counts() }),
      ]);
    },
  });
}
