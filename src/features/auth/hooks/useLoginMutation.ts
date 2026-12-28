import { useMutation } from '@tanstack/react-query';

import { useAuthSession } from '@/navigation/useAuthSession';

import { authService } from '../services';
import type { AuthSessionResult, LoginRequest } from '../types';

export function useLoginMutation() {
  const { establishSession } = useAuthSession();

  return useMutation<AuthSessionResult, unknown, LoginRequest>({
    mutationFn: async (payload) => {
      const result = await authService.login(payload);
      await establishSession(result.token, result.user);
      return result;
    },
  });
}
