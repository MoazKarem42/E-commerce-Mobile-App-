import { useMutation, type UseMutationResult, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/services/query/query-keys';

import { adminBlogsService } from '../services';
import type { BlogDto, CreateAdminBlogInput, UpdateAdminBlogInput } from '../types';

export interface UpdateAdminBlogVariables {
  id: string;
  input: UpdateAdminBlogInput;
}

export interface DeleteAdminBlogVariables {
  id: string;
  slug?: string;
}

export function useCreateAdminBlogMutation(): UseMutationResult<
  BlogDto,
  unknown,
  CreateAdminBlogInput
> {
  const queryClient = useQueryClient();

  return useMutation<BlogDto, unknown, CreateAdminBlogInput>({
    mutationFn: (input) => adminBlogsService.create(input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.blogs.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.counts() }),
      ]);
    },
  });
}

export function useUpdateAdminBlogMutation(): UseMutationResult<
  BlogDto,
  unknown,
  UpdateAdminBlogVariables
> {
  const queryClient = useQueryClient();

  return useMutation<BlogDto, unknown, UpdateAdminBlogVariables>({
    mutationFn: ({ id, input }) => adminBlogsService.update(id, input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.blogs.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.counts() }),
      ]);
    },
  });
}

export function useDeleteAdminBlogMutation(): UseMutationResult<
  void,
  unknown,
  DeleteAdminBlogVariables
> {
  const queryClient = useQueryClient();

  return useMutation<void, unknown, DeleteAdminBlogVariables>({
    mutationFn: ({ id }) => adminBlogsService.remove(id),
    onSuccess: async (_data, variables) => {
      const trimmedId = variables.id.trim();
      const trimmedSlug = variables.slug?.trim();

      queryClient.removeQueries({ queryKey: queryKeys.blogs.detail(trimmedId) });
      if (trimmedSlug && trimmedSlug !== trimmedId) {
        queryClient.removeQueries({ queryKey: queryKeys.blogs.detail(trimmedSlug) });
      }

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.blogs.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.counts() }),
      ]);
    },
  });
}
