# Mobile Application Architecture

This project is an **Expo SDK 58 / React Native + TypeScript** mobile application designed for a large-scale e-commerce platform. Its architecture combines **Layer-Based Architecture** for shared infrastructure with **Feature-Based Organization** for business domains, keeping daily workflows familiar for React and Next.js engineers.

---

## 1. Architectural Style: Layer-Based + Feature-Based

```
src/app/        --> Thin Expo Router route files (URL mapping & navigators only)
    |
    v
src/features/   --> Self-contained business domains (components, hooks, services, types, schemas)
    |
    v
Shared Layers   --> src/components, src/layouts, src/hooks, src/navigation, src/providers
    |
    v
Core Infra      --> src/api, src/store, src/services, src/theme, src/localization, src/utils, src/constants, src/types
```

### Dependency Direction Rules

1. **Route files (`src/app/`) stay thin.** They map routes/layouts and delegate UI and logic to feature components in `src/features/`.
2. **Features (`src/features/<domain>/`) own business logic.** Each feature contains its own `components/`, `hooks/`, `services/`, `types/`, and optional `schemas/`.
3. **Shared layers must NEVER import from `src/features/*`.**
   - This rule is enforced automatically by ESLint (`no-restricted-imports` in `eslint.config.js`) across `src/api`, `src/components`, `src/constants`, `src/hooks`, `src/layouts`, `src/localization`, `src/services`, `src/theme`, `src/types`, and `src/utils`.
4. **Avoid cross-feature spaghetti.** If two features need a shared UI primitive, utility, or type, extract it to the appropriate shared layer rather than importing internal files across feature boundaries.
5. **Use barrel exports (`index.ts`) only at feature/module boundaries** where they simplify imports without introducing circular dependencies.

---

## 2. Navigation Architecture (Expo Router)

Expo Router brings Next.js App Router conventions directly to React Native:

- Every file inside `src/app/` is a route; `_layout.tsx` defines a navigator (`Stack` or `Tabs`).
- **Root Layout (`src/app/_layout.tsx`)** mounts `AppProviders` and wraps the root `<Stack>` in Expo Router's `<LocaleProvider direction={direction}>` so navigation headers, transitions, and gestures adapt dynamically when switching between Arabic (`rtl`) and English (`ltr`).
- **Guest Browsing First:** `(tabs)`, `products`, `categories`, and `brands` are accessible to guests without signing in.
- **Protected Routes (`Stack.Protected`):** Authenticated-only route groups (`checkout`, `orders`) are wrapped in Expo Router SDK 58's `<Stack.Protected guard={isAuthenticated} redirectTo="(auth)">`. If a guest navigates to `/orders` or `/checkout`, or if an authenticated session expires mid-flow, Expo Router automatically redirects to the `(auth)` group.
- **Not Found (`src/app/+not-found.tsx`):** Catches unmatched deep links or invalid routes with a localized recovery screen.

---

## 3. Authentication & Security Model

| Concern                                                 | Strategy                                                                                                                                                                        |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Token model                                             | Single JWT (no refresh token).                                                                                                                                                  |
| Token storage                                           | **Expo SecureStore** (`src/services/storage/auth-token.service.ts`) backed by iOS Keychain / Android Keystore. Never stored in `AsyncStorage` or Redux state.                   |
| Logout                                                  | No logout API endpoint. Logout deletes the SecureStore token, resets Redux `authSession`, and clears cached TanStack Query data (`queryClient.clear()`).                        |
| Expired JWT (`401`)                                     | Response interceptor deletes the local token, resets session to `guest`, displays a localized toast, and redirects to `/(auth)/login`.                                          |
| Deactivated Account (`403` with deactivation code/flag) | Distinct strategy: clears local token, sets Redux `authSession.status = 'deactivated'` with `deactivationMessage`, displays a support-oriented alert banner on the auth screen. |
| Standard Forbidden (`403` without deactivation signal)  | Treated as a normal permission error (`FORBIDDEN`) without logging the user out.                                                                                                |

---

## 4. Provider Composition Order

`src/providers/AppProviders.tsx` composes global providers in a strict dependency order:

1. `GestureHandlerRootView` — required root wrapper for `react-native-gesture-handler` and `@gorhom/bottom-sheet`.
2. `SafeAreaProvider` — provides notch/status-bar/home-indicator insets.
3. `StoreProvider` — Redux Toolkit store for client-side state.
4. `QueryProvider` — TanStack Query `QueryClientProvider` + NetInfo/AppState lifecycle hooks.
5. `ThemeProvider` — centralized design tokens (`dark` default, `light` ready).
6. `LocalizationProvider` — `i18next` + runtime `en`/`ar` and `ltr`/`rtl` state.
7. `BottomSheetModalProvider` — enables modal bottom sheets anywhere in the tree.
8. `ErrorBoundary` — catches unexpected render exceptions with a recovery UI.
9. `AppBootstrap` — hydrates persisted language, theme, and SecureStore token status, registers Axios interceptors, manages `StatusBar`, and renders `ToastHost`.

---

## 5. Key React / Next.js → React Native Architectural Differences

- **No DOM or CSS Cascade:** Styles do not inherit down the tree (except nested `<Text>`). Every text node uses `<AppText>` so typography, color, font family, and RTL alignment stay consistent.
- **Flexbox Defaults to `column`:** Unlike web CSS (`flexDirection: 'row'`), React Native defaults every `<View>` to `flexDirection: 'column'`.
- **No `<div>` / `<button>` / `<img>`:** Use `<View>`, `<Pressable>` (via `AppButton`), `<AppText>`, and `expo-image` (`AppImage`).
- **Continuous Native Generation (CNG):** There are no committed `ios/` or `android/` folders. Native permissions, icons, localization, and splash screens are configured declaratively in `app.json` via Expo config plugins and generated on demand during builds.
- **App Lifecycle vs Browser Tabs:** Mobile apps background and resume via `AppState` and lose/regain connectivity via `NetInfo` — both are already wired into TanStack Query in `src/services/query/query-client.ts`.
