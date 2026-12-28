import { useQuery } from '@tanstack/react-query';

import { useAuthSession } from '@/navigation/useAuthSession';
import { queryKeys } from '@/services/query/query-keys';

import { authService } from '../services';
import type { AuthUser } from '../types';

export interface UseCurrentUserQueryOptions {
  enabled?: boolean;
}

export function useCurrentUserQuery(options: UseCurrentUserQueryOptions = {}) {
  const { isAuthenticated } = useAuthSession();

  return useQuery<AuthUser>({
    queryKey: queryKeys.profile.all,
    queryFn: () => authService.getCurrentUser(),
    enabled: options.enabled ?? isAuthenticated,
  });
}
