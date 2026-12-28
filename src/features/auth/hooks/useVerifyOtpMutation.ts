import { useMutation } from '@tanstack/react-query';

import type { ApiMessageData } from '@/types/api';

import { authService } from '../services';
import type { VerifyOtpRequest } from '../types';

export function useVerifyOtpMutation() {
  return useMutation<ApiMessageData, unknown, VerifyOtpRequest>({
    mutationFn: (payload) => authService.verifyOtp(payload),
  });
}
