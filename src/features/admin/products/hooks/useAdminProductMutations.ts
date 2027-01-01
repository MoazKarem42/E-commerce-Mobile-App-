import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ProductDetailDto } from '@/features/products';
import { queryKeys } from '@/services/query/query-keys';

import { adminProductsService } from '../services';
import type { AdminCreateProductPayload, AdminUpdateProductPayload } from '../types';

export interface UpdateAdminProductVariables {
  id: string;
  payload: AdminUpdateProductPayload;
}

export function useCreateAdminProductMutation() {
  const queryClient = useQueryClient();

  return useMutation<ProductDetailDto, unknown, AdminCreateProductPayload>({
    mutationFn: (payload) => adminProductsService.create(payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.products.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.counts() }),
      ]);
    },
  });
}

export function useUpdateAdminProductMutation() {
  const queryClient = useQueryClient();

  return useMutation<ProductDetailDto, unknown, UpdateAdminProductVariables>({
    mutationFn: ({ id, payload }) => adminProductsService.update(id, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.products.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.wishlist.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.cart.all }),
      ]);
    },
  });
}

export function useDeleteAdminProductMutation() {
  const queryClient = useQueryClient();

  return useMutation<void, unknown, string>({
    mutationFn: (id) => adminProductsService.remove(id),
    onSuccess: async (_data, deletedId) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.products.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.counts() }),
        queryClient.invalidateQueries({ queryKey: queryKeys.wishlist.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.cart.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.reviews.byProduct(deletedId) }),
      ]);
    },
  });
}
