import { useEffect, useState } from 'react';

import { netInfoService, type NetworkStatusSnapshot } from '@/services/network/netinfo.service';

export interface UseNetworkStatusResult extends NetworkStatusSnapshot {
  isOnline: boolean;
}

export function useNetworkStatus(): UseNetworkStatusResult {
  const [status, setStatus] = useState<NetworkStatusSnapshot>({
    isConnected: true,
    isInternetReachable: true,
    connectionType: 'unknown' as NetworkStatusSnapshot['connectionType'],
  });

  useEffect(() => {
    let active = true;

    void netInfoService.getCurrentStatus().then((initial) => {
      if (active) {
        setStatus(initial);
      }
    });

    const unsubscribe = netInfoService.subscribe((snapshot) => {
      if (active) {
        setStatus(snapshot);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const isOnline = status.isConnected && status.isInternetReachable !== false;

  return {
    ...status,
    isOnline,
  };
}
