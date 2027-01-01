import { useMutation, type UseMutationResult, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/services/query/query-keys';

import { adminCouponsService } from '../services';
import type { CouponDto, CreateAdminCouponInput, UpdateAdminCouponInput } from '../types';

export interface UpdateAdminCouponVariables {
  id: string;
  input: UpdateAdminCouponInput;
}

export function useCreateAdminCouponMutation(): UseMutationResult<
  CouponDto,
  unknown,
  CreateAdminCouponInput
> {
  const queryClient = useQueryClient();

  return useMutation<CouponDto, unknown, CreateAdminCouponInput>({
    mutationFn: (input) => adminCouponsService.create(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.coupons.all });
    },
  });
}

export function useUpdateAdminCouponMutation(): UseMutationResult<
  CouponDto,
  unknown,
  UpdateAdminCouponVariables
> {
  const queryClient = useQueryClient();

  return useMutation<CouponDto, unknown, UpdateAdminCouponVariables>({
    mutationFn: ({ id, input }) => adminCouponsService.update(id, input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.coupons.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.cart.all }),
      ]);
    },
  });
}

export function useDeleteAdminCouponMutation(): UseMutationResult<void, unknown, string> {
  const queryClient = useQueryClient();

  return useMutation<void, unknown, string>({
    mutationFn: (id) => adminCouponsService.remove(id),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.coupons.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.cart.all }),
      ]);
    },
  });
}
