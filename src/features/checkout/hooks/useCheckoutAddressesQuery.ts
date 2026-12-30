import { useQuery } from '@tanstack/react-query';

import { useAuthSession } from '@/navigation/useAuthSession';
import { queryKeys } from '@/services/query/query-keys';

import { ADDRESSES_STALE_TIME_MS } from '../constants';
import { getCheckoutAddresses } from '../services';

export interface UseCheckoutAddressesQueryOptions {
  enabled?: boolean;
}

export function useCheckoutAddressesQuery(options?: UseCheckoutAddressesQueryOptions) {
  const { isAuthenticated } = useAuthSession();

  return useQuery({
    queryKey: queryKeys.addresses.all,
    queryFn: getCheckoutAddresses,
    enabled: isAuthenticated && (options?.enabled ?? true),
    staleTime: ADDRESSES_STALE_TIME_MS,
  });
}
