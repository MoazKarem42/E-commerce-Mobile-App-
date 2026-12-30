import { useMutation } from '@tanstack/react-query';

import { authService } from '../services';
import type { AuthSessionResult, RegisterRequest } from '../types';

export function useRegisterMutation() {
  return useMutation<AuthSessionResult, unknown, RegisterRequest>({
    mutationFn: async (payload) => authService.register(payload),
  });
}
