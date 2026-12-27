# Mobile API Architecture

All network traffic flows through one centralized Axios layer (`src/api/`) and is consumed by feature hooks via TanStack Query.

---

## 1. Environment Configuration

Public client configuration is parsed and typed in `src/utils/env.ts`:

| Variable                          | Purpose                                                                                   |
| --------------------------------- | ----------------------------------------------------------------------------------------- |
| `EXPO_PUBLIC_API_BASE_URL`        | Backend REST API base URL (e.g., `https://api.example.com/api/v1`).                       |
| `EXPO_PUBLIC_API_TIMEOUT_MS`      | Request timeout in milliseconds (default `15000`).                                        |
| `EXPO_PUBLIC_APP_ENV`             | `development` \| `staging` \| `production`.                                               |
| `EXPO_PUBLIC_ENABLE_DEV_API_MOCK` | Enables the dev-only Axios diagnostic mock adapter used by the foundation sandbox screen. |

> **Security note:** Everything prefixed with `EXPO_PUBLIC_` is bundled into the mobile app binary. Never place secrets, API private keys, or admin tokens in environment files.

---

## 2. Request & Response Lifecycle

```
Feature Hook (TanStack Query)
    -> Feature Service (src/features/<domain>/services/*.service.ts)
    -> axiosInstance (src/api/axios-instance.ts)
    -> Request Interceptor:
         1. Reads JWT from Expo SecureStore (cached in memory via authTokenService)
         2. Attaches `Authorization: Bearer <token>` when present
         3. Attaches `Accept-Language: en | ar` matching active i18next language
    -> HTTP Transport
    -> Response Interceptor:
         - Success: returns response
         - Failure: normalizes ANY thrown error into `AppApiError`
           - `UNAUTHORIZED` (401): clears SecureStore token -> triggers `onUnauthorized` -> redirects to `/(auth)/login`
           - `ACCOUNT_DEACTIVATED` (403 + deactivation code/flag): clears SecureStore token -> triggers `onAccountDeactivated` -> sets `deactivated` session state & banner
           - `FORBIDDEN` (403 without deactivation): preserves session, rejects with normalized `FORBIDDEN` error
```

---

## 3. Normalized Error Contract (`AppApiError`)

Every rejected API call returns an instance of `AppApiError` (`src/api/api-error.ts`):

```ts
interface ApiError {
  code:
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
  message: string;
  statusCode: number | null;
  fieldErrors?: { field: string; message: string }[];
  backendCode?: string;
  isRetryable: boolean;
  raw?: unknown;
}
```

### Handling `401` vs `403` Safely

- **`401 Unauthorized`:** Always treated as an expired or invalid JWT. Because this platform uses a single JWT with no refresh token, the token is deleted immediately and the user is redirected to `/(auth)/login`.
- **`403 Forbidden` (Deactivated Account):** Detected ONLY when the backend payload explicitly indicates deactivation (`isDeactivated: true`, a machine code in `ACCOUNT_DEACTIVATED_CODES` such as `ACCOUNT_DEACTIVATED`, or deactivation text). Handled separately from `401` so the user sees an explicit account-deactivated banner rather than a confusing "session expired" loop.
- **`403 Forbidden` (Permission Denied):** Treated as `FORBIDDEN`. The user is **not** logged out.

---

## 4. Development-Only Diagnostic Mock

Because this repository does not currently contain a live backend service, the foundation verification screen (`src/features/foundation-demo/services/diagnostic.service.ts`) uses an **explicitly labeled development-only Axios adapter** (`DEV_ONLY_MOCK_ADAPTER`) when `EXPO_PUBLIC_API_BASE_URL` is unset or `EXPO_PUBLIC_ENABLE_DEV_API_MOCK=true`.

Using an Axios adapter (rather than bypassing Axios) ensures the real `axiosInstance`, request interceptor, response interceptor, `normalizeApiError`, and TanStack Query pipeline are exercised end-to-end without inventing fake e-commerce endpoints or fake catalog contracts.

Once your real backend is ready:

1. Set `EXPO_PUBLIC_API_BASE_URL` in `.env` and set `EXPO_PUBLIC_ENABLE_DEV_API_MOCK=false`.
2. Update `ACCOUNT_DEACTIVATED_CODES` in `src/constants/api.ts` if your backend uses a specific error code string for deactivated accounts.
3. Build real feature services inside `src/features/<domain>/services/` typed directly against your actual backend contracts.
