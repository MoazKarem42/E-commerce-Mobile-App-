import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/services/query/query-keys';

import { adminCategoriesService } from '../services';
import type {
  AdminSubCategoryDto,
  CategoryDto,
  CreateCategoryPayload,
  CreateSubCategoryPayload,
  UpdateCategoryPayload,
  UpdateSubCategoryPayload,
} from '../types';

export interface UpdateCategoryVariables {
  id: string;
  payload: UpdateCategoryPayload;
}

export interface UpdateSubCategoryVariables {
  id: string;
  payload: UpdateSubCategoryPayload;
}

export function useCreateCategoryMutation() {
  const queryClient = useQueryClient();

  return useMutation<CategoryDto, unknown, CreateCategoryPayload>({
    mutationFn: (payload) => adminCategoriesService.createCategory(payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.categories.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.counts() }),
      ]);
    },
  });
}

export function useUpdateCategoryMutation() {
  const queryClient = useQueryClient();

  return useMutation<CategoryDto, unknown, UpdateCategoryVariables>({
    mutationFn: ({ id, payload }) => adminCategoriesService.updateCategory(id, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.categories.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.subCategories.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.products.details() }),
      ]);
    },
  });
}

export function useDeleteCategoryMutation() {
  const queryClient = useQueryClient();

  return useMutation<void, unknown, string>({
    mutationFn: (id) => adminCategoriesService.deleteCategory(id),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.categories.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.subCategories.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.products.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.counts() }),
      ]);
    },
  });
}

export function useCreateSubCategoryMutation() {
  const queryClient = useQueryClient();

  return useMutation<AdminSubCategoryDto, unknown, CreateSubCategoryPayload>({
    mutationFn: (payload) => adminCategoriesService.createSubCategory(payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.subCategories.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.products.details() }),
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.counts() }),
      ]);
    },
  });
}

export function useUpdateSubCategoryMutation() {
  const queryClient = useQueryClient();

  return useMutation<AdminSubCategoryDto, unknown, UpdateSubCategoryVariables>({
    mutationFn: ({ id, payload }) => adminCategoriesService.updateSubCategory(id, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.subCategories.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.products.details() }),
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.counts() }),
      ]);
    },
  });
}

export function useDeleteSubCategoryMutation() {
  const queryClient = useQueryClient();

  return useMutation<void, unknown, string>({
    mutationFn: (id) => adminCategoriesService.deleteSubCategory(id),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.subCategories.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.products.details() }),
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.counts() }),
      ]);
    },
  });
}
