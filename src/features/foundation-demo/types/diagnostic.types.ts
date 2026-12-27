export type DiagnosticScenario = 'success' | 'network' | 'unauthorized' | 'deactivated';

export interface DiagnosticResult {
  source: 'dev-only-mock' | 'configured-api';
  endpoint: string;
  checkedAt: string;
  acceptLanguage: string;
  authHeaderAttached: boolean;
  note: string;
}
