export type ApiErrorCode =
  | 'NETWORK_ERROR'
  | 'TIMEOUT_ERROR'
  | 'UNAUTHORIZED'
  | 'ACCOUNT_DEACTIVATED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'VALIDATION_ERROR'
  | 'RATE_LIMITED'
  | 'SERVER_ERROR'
  | 'CANCELLED'
  | 'UNKNOWN_ERROR';

export interface ValidationFieldError {
  field: string;
  message: string;
}

export interface ApiError {
  code: ApiErrorCode;
  message: string;
  statusCode: number | null;
  fieldErrors?: ValidationFieldError[];
  backendCode?: string;
  isRetryable: boolean;
  raw?: unknown;
}

export interface ApiSuccessResponse<TData> {
  status: 'success';
  data: TData;
  message?: string;
}

export interface ApiPaginatedResponse<TData> {
  status: 'success';
  data: TData[];
  pagination: {
    count: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ApiMessageData {
  message: string;
}

export interface ExpressValidatorErrorItem {
  type?: string;
  value?: unknown;
  msg: string;
  path?: string;
  field?: string;
  location?: string;
}

export interface ApiErrorResponse {
  status: number | 'error';
  message: string | ExpressValidatorErrorItem[];
  statusText?: 'fail' | 'error';
  data?: null;
}

export interface ApiEnvelope<TData> {
  data: TData;
  message?: string;
}
