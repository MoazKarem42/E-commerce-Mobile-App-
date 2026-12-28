import { useMutation } from '@tanstack/react-query';

import type { ApiMessageData } from '@/types/api';

import { authService } from '../services';
import type { ResetPasswordRequest } from '../types';

export function useResetPasswordMutation() {
  return useMutation<ApiMessageData, unknown, ResetPasswordRequest>({
    mutationFn: (payload) => authService.resetPassword(payload),
  });
}
