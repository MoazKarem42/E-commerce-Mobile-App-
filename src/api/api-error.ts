import { isAxiosError, isCancel } from 'axios';

import { ACCOUNT_DEACTIVATED_CODES, HTTP_STATUS } from '@/constants/api';
import type { ApiError, ApiErrorCode, ValidationFieldError } from '@/types/api';

export class AppApiError extends Error implements ApiError {
  readonly code: ApiErrorCode;
  readonly statusCode: number | null;
  readonly fieldErrors?: ValidationFieldError[];
  readonly backendCode?: string;
  readonly isRetryable: boolean;
  readonly raw?: unknown;

  constructor(params: ApiError) {
    super(params.message);
    this.name = 'AppApiError';
    this.code = params.code;
    this.statusCode = params.statusCode;
    this.fieldErrors = params.fieldErrors;
    this.backendCode = params.backendCode;
    this.isRetryable = params.isRetryable;
    this.raw = params.raw;
  }
}

export function isAppApiError(error: unknown): error is AppApiError {
  return error instanceof AppApiError;
}

interface RawBackendErrorBody {
  status?: unknown;
  statusText?: unknown;
  message?: unknown;
  error?: unknown;
  code?: unknown;
  errorCode?: unknown;
  reason?: unknown;
  accountStatus?: unknown;
  isDeactivated?: unknown;
  errors?: unknown;
}

function asRecord(value: unknown): RawBackendErrorBody | null {
  if (typeof value === 'object' && value !== null) {
    return value as RawBackendErrorBody;
  }
  return null;
}

function extractMessage(body: RawBackendErrorBody | null, fallback: string): string {
  if (Array.isArray(body?.message)) {
    for (const item of body.message) {
      if (typeof item === 'object' && item !== null) {
        const entry = item as Record<string, unknown>;
        const candidate =
          typeof entry.msg === 'string'
            ? entry.msg
            : typeof entry.message === 'string'
              ? entry.message
              : null;
        if (candidate && candidate.trim().length > 0) {
          return candidate.trim();
        }
      }
    }
  }
  if (typeof body?.message === 'string' && body.message.trim().length > 0) {
    return body.message.trim();
  }
  if (typeof body?.error === 'string' && body.error.trim().length > 0) {
    return body.error.trim();
  }
  return fallback;
}

function extractBackendCode(body: RawBackendErrorBody | null): string | undefined {
  const candidate = body?.code ?? body?.errorCode ?? body?.reason ?? body?.accountStatus;
  if (typeof candidate === 'string' && candidate.trim().length > 0) {
    return candidate.trim().toUpperCase();
  }
  return undefined;
}

function isAccountDeactivatedResponse(
  body: RawBackendErrorBody | null,
  backendCode?: string,
): boolean {
  if (body?.isDeactivated === true) {
    return true;
  }

  if (backendCode && (ACCOUNT_DEACTIVATED_CODES as readonly string[]).includes(backendCode)) {
    return true;
  }

  const message = extractMessage(body, '').toLowerCase();
  return (
    message.includes('deactivated') ||
    message.includes('account disabled') ||
    message.includes('account suspended')
  );
}

function parseFieldErrorArray(rawList: unknown[]): ValidationFieldError[] | undefined {
  const mapped = rawList
    .map((item): ValidationFieldError | null => {
      if (typeof item === 'object' && item !== null) {
        const entry = item as Record<string, unknown>;
        const field =
          typeof entry.path === 'string'
            ? entry.path
            : typeof entry.field === 'string'
              ? entry.field
              : null;
        const message =
          typeof entry.msg === 'string'
            ? entry.msg
            : typeof entry.message === 'string'
              ? entry.message
              : null;
        if (field && message) {
          return { field, message };
        }
      }
      return null;
    })
    .filter((item): item is ValidationFieldError => item !== null);

  return mapped.length > 0 ? mapped : undefined;
}

function extractFieldErrors(body: RawBackendErrorBody | null): ValidationFieldError[] | undefined {
  if (Array.isArray(body?.message)) {
    const parsedMessageErrors = parseFieldErrorArray(body.message);
    if (parsedMessageErrors) {
      return parsedMessageErrors;
    }
  }

  const rawErrors = body?.errors;
  if (!rawErrors) {
    return undefined;
  }

  if (Array.isArray(rawErrors)) {
    return parseFieldErrorArray(rawErrors);
  }

  if (typeof rawErrors === 'object') {
    const entries: ValidationFieldError[] = [];
    for (const [field, value] of Object.entries(rawErrors as Record<string, unknown>)) {
      if (typeof value === 'string') {
        entries.push({ field, message: value });
      } else if (Array.isArray(value) && typeof value[0] === 'string') {
        entries.push({ field, message: value[0] });
      }
    }
    return entries.length > 0 ? entries : undefined;
  }

  return undefined;
}

export function normalizeApiError(error: unknown): AppApiError {
  if (isAppApiError(error)) {
    return error;
  }

  if (isCancel(error)) {
    return new AppApiError({
      code: 'CANCELLED',
      message: 'Request was cancelled.',
      statusCode: null,
      isRetryable: false,
      raw: error,
    });
  }

  if (isAxiosError(error)) {
    const axiosCode = error.code;
    if (axiosCode === 'ECONNABORTED' || axiosCode === 'ETIMEDOUT') {
      return new AppApiError({
        code: 'TIMEOUT_ERROR',
        message: 'The request timed out.',
        statusCode: null,
        isRetryable: true,
        raw: error,
      });
    }

    if (!error.response) {
      return new AppApiError({
        code: 'NETWORK_ERROR',
        message: 'Unable to reach the server. Check your internet connection.',
        statusCode: null,
        isRetryable: true,
        raw: error,
      });
    }

    const status = error.response.status;
    const body = asRecord(error.response.data);
    const backendCode = extractBackendCode(body);

    if (status === HTTP_STATUS.UNAUTHORIZED) {
      return new AppApiError({
        code: 'UNAUTHORIZED',
        message: extractMessage(body, 'Your session has expired. Please sign in again.'),
        statusCode: status,
        backendCode,
        isRetryable: false,
        raw: error,
      });
    }

    if (status === HTTP_STATUS.FORBIDDEN) {
      if (isAccountDeactivatedResponse(body, backendCode)) {
        return new AppApiError({
          code: 'ACCOUNT_DEACTIVATED',
          message: extractMessage(
            body,
            'Your account has been deactivated. Contact support for assistance.',
          ),
          statusCode: status,
          backendCode: backendCode ?? 'ACCOUNT_DEACTIVATED',
          isRetryable: false,
          raw: error,
        });
      }

      return new AppApiError({
        code: 'FORBIDDEN',
        message: extractMessage(body, 'You do not have permission to perform this action.'),
        statusCode: status,
        backendCode,
        isRetryable: false,
        raw: error,
      });
    }

    if (status === HTTP_STATUS.NOT_FOUND) {
      return new AppApiError({
        code: 'NOT_FOUND',
        message: extractMessage(body, 'The requested resource was not found.'),
        statusCode: status,
        backendCode,
        isRetryable: false,
        raw: error,
      });
    }

    if (status === HTTP_STATUS.CONFLICT) {
      return new AppApiError({
        code: 'CONFLICT',
        message: extractMessage(body, 'This resource already exists.'),
        statusCode: status,
        backendCode,
        isRetryable: false,
        raw: error,
      });
    }

    if (status === HTTP_STATUS.BAD_REQUEST || status === HTTP_STATUS.UNPROCESSABLE_ENTITY) {
      return new AppApiError({
        code: 'VALIDATION_ERROR',
        message: extractMessage(body, 'Please review the submitted values and try again.'),
        statusCode: status,
        backendCode,
        fieldErrors: extractFieldErrors(body),
        isRetryable: false,
        raw: error,
      });
    }

    if (status === HTTP_STATUS.TOO_MANY_REQUESTS) {
      return new AppApiError({
        code: 'RATE_LIMITED',
        message: extractMessage(body, 'Too many requests. Please wait a moment and try again.'),
        statusCode: status,
        backendCode,
        isRetryable: true,
        raw: error,
      });
    }

    if (status >= HTTP_STATUS.INTERNAL_SERVER_ERROR) {
      return new AppApiError({
        code: 'SERVER_ERROR',
        message: extractMessage(body, 'A server error occurred. Please try again shortly.'),
        statusCode: status,
        backendCode,
        isRetryable: true,
        raw: error,
      });
    }

    return new AppApiError({
      code: 'UNKNOWN_ERROR',
      message: extractMessage(body, error.message || 'An unexpected error occurred.'),
      statusCode: status,
      backendCode,
      isRetryable: false,
      raw: error,
    });
  }

  if (error instanceof Error) {
    return new AppApiError({
      code: 'UNKNOWN_ERROR',
      message: error.message || 'An unexpected error occurred.',
      statusCode: null,
      isRetryable: false,
      raw: error,
    });
  }

  return new AppApiError({
    code: 'UNKNOWN_ERROR',
    message: 'An unexpected error occurred.',
    statusCode: null,
    isRetryable: false,
    raw: error,
  });
}

export function getApiErrorTranslationKey(error: unknown): string {
  const normalized = normalizeApiError(error);
  switch (normalized.code) {
    case 'NETWORK_ERROR':
      return 'errors.network';
    case 'TIMEOUT_ERROR':
      return 'errors.timeout';
    case 'UNAUTHORIZED':
      return 'errors.unauthorized';
    case 'ACCOUNT_DEACTIVATED':
      return 'errors.accountDeactivated';
    case 'FORBIDDEN':
      return 'errors.forbidden';
    case 'NOT_FOUND':
      return 'errors.notFound';
    case 'CONFLICT':
      return 'errors.conflict';
    case 'VALIDATION_ERROR':
      return 'errors.validation';
    case 'RATE_LIMITED':
      return 'errors.rateLimited';
    case 'SERVER_ERROR':
      return 'errors.server';
    default:
      return 'errors.unknown';
  }
}
