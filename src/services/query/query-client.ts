import { focusManager, onlineManager, QueryClient } from '@tanstack/react-query';
import { AppState, type AppStateStatus, Platform } from 'react-native';

import { isAppApiError } from '@/api/api-error';
import { API_CONSTANTS } from '@/constants/api';
import { isOnlineFromState, netInfoService } from '@/services/network/netinfo.service';

function shouldRetryQuery(failureCount: number, error: unknown): boolean {
  if (failureCount >= API_CONSTANTS.DEFAULT_RETRY_COUNT) {
    return false;
  }

  if (isAppApiError(error)) {
    return error.isRetryable;
  }

  return true;
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: API_CONSTANTS.STALE_TIME_MS,
        gcTime: API_CONSTANTS.GC_TIME_MS,
        retry: shouldRetryQuery,
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10_000),
        refetchOnReconnect: true,
        refetchOnWindowFocus: true,
        networkMode: 'online',
      },
      mutations: {
        retry: false,
        networkMode: 'online',
      },
    },
  });
}

export const queryClient = createQueryClient();

/**
 * Integrates TanStack Query with React Native's connectivity (NetInfo)
 * and foreground lifecycle (AppState). Returns a cleanup function.
 */
export function setupQueryLifecycle(): () => void {
  const unsubscribeNetInfo = netInfoService.subscribe((_snapshot, rawState) => {
    onlineManager.setOnline(isOnlineFromState(rawState));
  });

  const handleAppStateChange = (status: AppStateStatus) => {
    if (Platform.OS !== 'web') {
      focusManager.setFocused(status === 'active');
    }
  };

  const appStateSubscription = AppState.addEventListener('change', handleAppStateChange);

  return () => {
    unsubscribeNetInfo();
    appStateSubscription.remove();
  };
}
