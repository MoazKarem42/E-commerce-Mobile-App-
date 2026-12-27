export const API_CONSTANTS = {
  DEFAULT_TIMEOUT_MS: 15_000,
  DEFAULT_RETRY_COUNT: 1,
  STALE_TIME_MS: 1000 * 60 * 2, // 2 minutes
  GC_TIME_MS: 1000 * 60 * 15, // 15 minutes
} as const;

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const;

/**
 * Backend-agnostic machine codes used to identify deactivated accounts
 * inside 403 Forbidden payloads without falsely treating every 403 as an expired token.
 * Update or extend when integrating with the live backend contract.
 */
export const ACCOUNT_DEACTIVATED_CODES = [
  'ACCOUNT_DEACTIVATED',
  'USER_DEACTIVATED',
  'ACCOUNT_DISABLED',
  'ACCOUNT_SUSPENDED',
] as const;
