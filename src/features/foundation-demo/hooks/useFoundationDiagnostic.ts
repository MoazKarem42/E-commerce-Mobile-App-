import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/services/query/query-keys';

import { fetchFoundationDiagnostic } from '../services/diagnostic.service';
import type { DiagnosticScenario } from '../types/diagnostic.types';

export function useFoundationDiagnostic(scenario: DiagnosticScenario) {
  return useQuery({
    queryKey: queryKeys.foundationDemo.diagnostic(scenario),
    queryFn: () => fetchFoundationDiagnostic(scenario),
    retry: scenario === 'success' ? 1 : false,
  });
}
