import type { Href } from 'expo-router';
import { useCallback } from 'react';

import { ROUTES } from '@/navigation/routes';
import { queryClient } from '@/services/query/query-client';
import { queryKeys } from '@/services/query/query-keys';
import { authTokenService } from '@/services/storage/auth-token.service';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  clearDeactivationMessage as clearDeactivationMessageAction,
  clearPendingRedirect as clearPendingRedirectAction,
  clearSession,
  setAuthenticatedSession,
  setPendingRedirect as setPendingRedirectAction,
} from '@/store/slices/auth-session.slice';

function isSafeInternalRedirect(value: string | null | undefined): value is Extract<Href, string> {
  if (!value || typeof value !== 'string') {
    return false;
  }
  const trimmed = value.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) {
    return false;
  }
  if (
    trimmed.startsWith('/(auth)') ||
    trimmed.startsWith('/login') ||
    trimmed.startsWith('/register') ||
    trimmed.startsWith('/forgot-password') ||
    trimmed.startsWith('/otp') ||
    trimmed.startsWith('/reset-password')
  ) {
    return false;
  }
  return true;
}

export function useAuthSession() {
  const dispatch = useAppDispatch();
  const session = useAppSelector((state) => state.authSession);

  const establishSession = useCallback(
    async (jwtToken: string, user?: unknown) => {
      await authTokenService.setToken(jwtToken);
      if (user !== undefined) {
        queryClient.setQueryData(queryKeys.profile.all, user);
      }
      dispatch(setAuthenticatedSession());
    },
    [dispatch],
  );

  const logoutLocally = useCallback(async () => {
    await authTokenService.clearToken();
    dispatch(clearSession());
    queryClient.clear();
  }, [dispatch]);

  const setPendingRedirect = useCallback(
    (redirect: string | null) => {
      dispatch(setPendingRedirectAction(redirect));
    },
    [dispatch],
  );

  const clearDeactivationMessage = useCallback(() => {
    dispatch(clearDeactivationMessageAction());
  }, [dispatch]);

  const consumePostAuthRedirect = useCallback(
    (returnToParam?: string): Href => {
      const candidate = returnToParam ?? session.pendingRedirect;
      if (session.pendingRedirect !== null) {
        dispatch(clearPendingRedirectAction());
      }
      return isSafeInternalRedirect(candidate) ? candidate : ROUTES.HOME;
    },
    [dispatch, session.pendingRedirect],
  );

  return {
    status: session.status,
    isHydrating: session.status === 'hydrating',
    isAuthenticated: session.status === 'authenticated',
    isGuest: session.status === 'guest',
    isDeactivated: session.status === 'deactivated',
    deactivationMessage: session.deactivationMessage,
    pendingRedirect: session.pendingRedirect,
    establishSession,
    logoutLocally,
    setPendingRedirect,
    clearDeactivationMessage,
    consumePostAuthRedirect,
  };
}
