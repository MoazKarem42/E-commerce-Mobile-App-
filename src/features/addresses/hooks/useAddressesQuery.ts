import { useQuery } from '@tanstack/react-query';

import { useAuthSession } from '@/navigation/useAuthSession';
import { queryKeys } from '@/services/query/query-keys';

import { ADDRESSES_STALE_TIME_MS } from '../constants';
import { getAddresses } from '../services';

export interface UseAddressesQueryOptions {
  enabled?: boolean;
}

export function useAddressesQuery(options?: UseAddressesQueryOptions) {
  const { isAuthenticated } = useAuthSession();

  return useQuery({
    queryKey: queryKeys.addresses.all,
    queryFn: getAddresses,
    enabled: isAuthenticated && (options?.enabled ?? true),
    staleTime: ADDRESSES_STALE_TIME_MS,
  });
}
