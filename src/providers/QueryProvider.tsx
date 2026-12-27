import { QueryClientProvider } from '@tanstack/react-query';
import React, { useEffect } from 'react';

import { queryClient, setupQueryLifecycle } from '@/services/query/query-client';

export function QueryProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    return setupQueryLifecycle();
  }, []);

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
