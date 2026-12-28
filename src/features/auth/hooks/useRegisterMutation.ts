import { useMutation } from '@tanstack/react-query';

import { useAuthSession } from '@/navigation/useAuthSession';

import { authService } from '../services';
import type { AuthSessionResult, RegisterRequest } from '../types';

export function useRegisterMutation() {
  const { establishSession } = useAuthSession();

  return useMutation<AuthSessionResult, unknown, RegisterRequest>({
    mutationFn: async (payload) => {
      const result = await authService.register(payload);
      await establishSession(result.token, result.user);
      return result;
    },
  });
}
