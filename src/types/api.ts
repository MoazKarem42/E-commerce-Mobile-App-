export type ApiErrorCode =
  | 'NETWORK_ERROR'
  | 'TIMEOUT_ERROR'
  | 'UNAUTHORIZED'
  | 'ACCOUNT_DEACTIVATED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'VALIDATION_ERROR'
  | 'RATE_LIMITED'
  | 'SERVER_ERROR'
  | 'CANCELLED'
  | 'UNKNOWN_ERROR';

export interface ValidationFieldError {
  field: string;
  message: string;
}

/**
 * Normalized error shape returned by all API calls through our Axios response interceptor.
 * Feature hooks and UI components should rely ONLY on this shape instead of inspecting raw AxiosError.
 */
export interface ApiError {
  code: ApiErrorCode;
  message: string;
  statusCode: number | null;
  fieldErrors?: ValidationFieldError[];
  backendCode?: string;
  isRetryable: boolean;
  raw?: unknown;
}

/**
 * Optional generic envelope type for backends that wrap responses in { data, message }.
 * Do not assume every endpoint uses an envelope — type each service against the real contract.
 */
export interface ApiEnvelope<TData> {
  data: TData;
  message?: string;
}
