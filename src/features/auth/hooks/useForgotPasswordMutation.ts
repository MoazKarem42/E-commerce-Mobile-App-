import { useMutation } from '@tanstack/react-query';

import type { ApiMessageData } from '@/types/api';

import { authService } from '../services';
import type { ForgotPasswordRequest } from '../types';

export function useForgotPasswordMutation() {
  return useMutation<ApiMessageData, unknown, ForgotPasswordRequest>({
    mutationFn: (payload) => authService.forgotPassword(payload),
  });
}
