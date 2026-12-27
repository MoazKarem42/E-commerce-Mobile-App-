# Mobile State Management Architecture

This project strictly separates **Server State** (TanStack Query), **Client UI/App State** (Redux Toolkit), and **Persistent Device Storage** (Expo SecureStore vs AsyncStorage).

---

## 1. Golden Rule: Where Does State Belong?

| State Category                           | Owner                                        | Examples                                                                                                                                                                                                                          |
| ---------------------------------------- | -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Server State**                         | **TanStack Query** (`@tanstack/react-query`) | Products, categories, brands, product details, reviews, user profile, saved addresses, server cart, wishlist, coupons, order history, blogs.                                                                                      |
| **Global Client State**                  | **Redux Toolkit** (`src/store/`)             | Auth session status (`hydrating` / `guest` / `authenticated` / `deactivated`), UI preferences (`language`, `themeMode`), active global toast (`uiFeedback`), future cross-screen UI state (e.g., active filter sheet selections). |
| **Sensitive Persistent Data**            | **Expo SecureStore** (`authTokenService`)    | JWT authentication token ONLY. Never duplicated in Redux or AsyncStorage.                                                                                                                                                         |
| **Non-Sensitive Persistent Preferences** | **AsyncStorage** (`asyncStorageService`)     | Selected language (`en`/`ar`), theme mode (`dark`/`light`).                                                                                                                                                                       |
| **Local Component / Form State**         | **React `useState` / React Hook Form**       | Text inputs, modal open toggles, active tab/chip selection inside a single screen.                                                                                                                                                |

> **Do NOT mirror TanStack Query responses into Redux slices.** Duplicating server data in Redux causes stale state bugs and boilerplate. If multiple components need the same server resource (for example, user profile or cart count), call the same TanStack Query hook — TanStack Query deduplicates requests and shares the cache automatically.

---

## 2. Redux Toolkit Setup (`src/store/`)

- **Store:** `src/store/index.ts` exports `store`, `RootState`, and `AppDispatch`.
- **Root Reducer:** `src/store/root-reducer.ts` combines:
  - `authSession` (`src/store/slices/auth-session.slice.ts`)
  - `appPreferences` (`src/store/slices/app-preferences.slice.ts`)
  - `uiFeedback` (`src/store/slices/ui-feedback.slice.ts`)
- **Typed Hooks:** Always import `useAppDispatch` and `useAppSelector` from `@/store/hooks` instead of raw `useDispatch`/`useSelector`.
- **Middleware:** `src/store/middleware/index.ts` provides a single extension point if cross-cutting middleware is ever needed.

---

## 3. TanStack Query Setup (`src/services/query/`)

### QueryClient Defaults (`query-client.ts`)

- `staleTime`: 2 minutes (`API_CONSTANTS.STALE_TIME_MS`)
- `gcTime`: 15 minutes (`API_CONSTANTS.GC_TIME_MS`)
- `retry`: Smart retry policy driven by `AppApiError.isRetryable`:
  - Retries transient errors (`NETWORK_ERROR`, `TIMEOUT_ERROR`, `SERVER_ERROR`, `RATE_LIMITED`) up to `DEFAULT_RETRY_COUNT` with exponential backoff.
  - Never retries `UNAUTHORIZED`, `ACCOUNT_DEACTIVATED`, `FORBIDDEN`, `VALIDATION_ERROR`, `NOT_FOUND`, or `CANCELLED`.
- `mutations.retry`: `false` by default (prevent accidental duplicate checkout/order mutations!).

### React Native Lifecycle Integration

Unlike web browsers, React Native has no `window.focus` or `navigator.onLine` events by default. `setupQueryLifecycle()` in `src/services/query/query-client.ts` (mounted by `QueryProvider`) bridges both:

1. **Connectivity (`onlineManager`):** Subscribes to `@react-native-community/netinfo`. Queries pause offline and automatically refetch when connectivity returns.
2. **Foreground Focus (`focusManager`):** Subscribes to React Native `AppState`. When the user returns from background (`status === 'active'`), stale queries refresh cleanly.

### Query Key Conventions (`query-keys.ts`)

Always define keys centrally using hierarchical tuples:

```ts
// Feature -> Scope -> Params
queryKeys.products.all; // ['products']
queryKeys.products.lists(); // ['products', 'list']
queryKeys.products.list({ page: 1 }); // ['products', 'list', { page: 1 }]
queryKeys.products.detail('prod_123'); // ['products', 'detail', 'prod_123']
```

Invalidation becomes clean and surgical:

```ts
queryClient.invalidateQueries({ queryKey: queryKeys.cart.all });
```

### Pagination & Infinite Queries (`pagination.ts`)

Use the shared helpers for paginated endpoints paired with `@shopify/flash-list`:

- `getNextPageParamFromMeta(lastPage)` — derives the next page number from `PaginationMeta`.
- `flattenPaginatedPages(data?.pages)` — flattens `useInfiniteQuery` pages into a single array for `FlashList`.
