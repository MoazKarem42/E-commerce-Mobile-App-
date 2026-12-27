import { useCallback } from 'react';

import { queryClient } from '@/services/query/query-client';
import { authTokenService } from '@/services/storage/auth-token.service';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { clearSession, setAuthenticatedSession } from '@/store/slices/auth-session.slice';

/**
 * Coordinates authentication session state across SecureStore, Redux, and TanStack Query.
 *
 * Auth rules:
 * - Single JWT stored exclusively in Expo SecureStore.
 * - No refresh token, no backend logout endpoint.
 * - Logout deletes the local token and clears cached server state.
 */
export function useAuthSession() {
  const dispatch = useAppDispatch();
  const session = useAppSelector((state) => state.authSession);

  const establishSession = useCallback(
    async (jwtToken: string) => {
      await authTokenService.setToken(jwtToken);
      dispatch(setAuthenticatedSession());
    },
    [dispatch],
  );

  const logoutLocally = useCallback(async () => {
    await authTokenService.clearToken();
    dispatch(clearSession());
    queryClient.clear();
  }, [dispatch]);

  return {
    status: session.status,
    isHydrating: session.status === 'hydrating',
    isAuthenticated: session.status === 'authenticated',
    isGuest: session.status === 'guest',
    isDeactivated: session.status === 'deactivated',
    deactivationMessage: session.deactivationMessage,
    establishSession,
    logoutLocally,
  };
}
