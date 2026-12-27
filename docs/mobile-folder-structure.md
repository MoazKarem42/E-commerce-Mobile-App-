# Mobile Folder Structure

This project is initialized directly at the repository root (`mobile-ecommerce`) because inspection confirmed the repository was empty with no existing web application or backend directory.

---

## Root Layout

```
.
├── app.json                 # Expo app configuration, scheme, and native config plugins (CNG)
├── eas.json                 # Expo Application Services (EAS) build & submit profiles
├── eslint.config.js         # ESLint flat config + Prettier + architecture boundary rules
├── index.ts                 # Custom entry point (loads gesture-handler before expo-router/entry)
├── package.json             # Dependencies and npm scripts
├── tsconfig.json            # Strict TypeScript config + @/* -> ./src/* alias
├── .env.example             # Public environment variable template (never commit secrets)
├── .prettierrc              # Prettier formatting rules
├── assets/                  # Static Expo app icon and adaptive icon assets referenced by app.json
├── docs/                    # Architecture, folder, dependency, state, API, and developer guides
└── src/                     # All application source code
```

---

## `src/` Directory Responsibilities

```
src/
├── api/                     # Centralized Axios client, interceptors, and error normalizer
│   ├── api-error.ts         # AppApiError class, normalizeApiError(), translation key mapper
│   ├── axios-instance.ts    # Pre-configured Axios instance (baseURL, timeout, JSON headers)
│   ├── interceptors.ts      # JWT + Accept-Language request injection; 401 & 403-deactivated handling
│   └── index.ts
│
├── app/                     # Expo Router routes & navigators (KEEP LIGHTWEIGHT)
│   ├── _layout.tsx          # Root Stack, AppProviders, LocaleProvider, Stack.Protected guards
│   ├── +not-found.tsx       # Fallback 404 screen
│   ├── (auth)/              # Authentication route group (login, future register/forgot)
│   ├── (tabs)/              # Bottom tab navigator (Home, Explore, Cart, Profile)
│   ├── products/            # Guest-accessible nested product stack
│   ├── categories/          # Guest-accessible nested categories stack
│   ├── brands/              # Guest-accessible nested brands stack
│   ├── checkout/            # Protected checkout stack (Stack.Protected)
│   └── orders/              # Protected orders stack (Stack.Protected)
│
├── assets/                  # In-app bundled assets
│   ├── fonts/               # Custom Latin & Arabic font files (loaded via expo-font)
│   ├── images/              # Local illustrations/placeholders
│   └── icons/               # Custom SVG icons (when lucide-react-native is not enough)
│
├── components/              # Shared, business-agnostic UI building blocks
│   ├── ui/                  # Primitives: AppText, AppButton, AppCard, StatusBadge, AppTextInput
│   ├── forms/               # React Hook Form + Zod adapters: ControlledTextInput
│   ├── feedback/            # ErrorBoundary, ToastHost, LoadingState, ErrorState, EmptyState
│   └── common/              # Cross-cutting shared media/helpers: AppImage
│
├── constants/               # Static non-secret configuration constants
│   ├── api.ts               # Timeouts, HTTP status codes, deactivated account backend codes
│   ├── app.ts               # Supported languages, default theme mode
│   └── storage-keys.ts      # Separated SECURE_STORAGE_KEYS and ASYNC_STORAGE_KEYS
│
├── features/                # Domain-specific feature modules
│   ├── auth/                # Auth UI shell, login Zod schema (ready for backend contract)
│   ├── foundation-demo/     # Temporary verification sandbox demonstrating the full foundation
│   ├── products/            # Scaffolded: components/, hooks/, services/, types/
│   ├── categories/          # Reserved for categories feature
│   ├── brands/              # Reserved for brands feature
│   ├── cart/                # Reserved for cart feature
│   ├── wishlist/            # Reserved for wishlist feature
│   ├── coupons/             # Reserved for coupons feature
│   ├── checkout/            # Reserved for checkout feature
│   ├── orders/              # Reserved for orders feature
│   ├── reviews/             # Reserved for reviews feature
│   ├── profile/             # Reserved for profile feature
│   ├── addresses/           # Reserved for addresses feature
│   ├── blogs/               # Reserved for blogs feature
│   └── content/             # Reserved for static/CMS content feature
│
├── hooks/                   # Shared hooks (useAppTheme, useDirection, useNetworkStatus, useDebounce, useToast)
├── layouts/                 # Reusable screen layout wrappers (ScreenContainer)
│
├── localization/            # i18next setup, TypeScript augmentation, and translation JSONs
│   ├── i18n.ts
│   ├── types.ts
│   └── locales/
│       ├── ar/common.json
│       └── en/common.json
│
├── navigation/              # Typed route constants and session coordination hook
│   ├── routes.ts
│   └── useAuthSession.ts
│
├── providers/               # Global React context/provider wrappers
│   ├── AppProviders.tsx
│   ├── LocalizationProvider.tsx
│   ├── QueryProvider.tsx
│   ├── StoreProvider.tsx
│   └── ThemeProvider.tsx
│
├── services/                # Platform, storage, media, network, and query client services
│   ├── media/image-picker.service.ts
│   ├── network/netinfo.service.ts
│   ├── query/               # query-client.ts, query-keys.ts, pagination.ts
│   └── storage/             # secure-storage.service.ts, async-storage.service.ts, auth-token.service.ts
│
├── store/                   # Redux Toolkit store (client-side state only)
│   ├── index.ts
│   ├── hooks.ts
│   ├── root-reducer.ts
│   ├── middleware/index.ts
│   └── slices/              # auth-session.slice.ts, app-preferences.slice.ts, ui-feedback.slice.ts
│
├── theme/                   # Centralized design token system (dark default + light parity)
│   ├── colors.ts
│   ├── dimensions.ts
│   ├── elevation.ts
│   ├── radius.ts
│   ├── spacing.ts
│   ├── typography.ts
│   └── index.ts
│
├── types/                   # Shared global TypeScript contracts (api.ts, common.ts, env.ts)
└── utils/                   # Pure helper functions (env.ts, rtl.ts, format.ts)
```

---

## Documented Architectural Adjustments

1. **Repository Root Location:** Initialized at root instead of `mobile/` because the repository contained no existing web or backend code.
2. **Custom `index.ts` Entry Point:** Configured `package.json`'s `"main": "index.ts"` so `import 'react-native-gesture-handler'` executes strictly before `import 'expo-router/entry'`, preventing gesture initialization edge cases on Android.
3. **Sub-grouped `src/services/`:** Organized into `storage/`, `network/`, `media/`, and `query/` subfolders to keep service files small and discoverable as the app scales.
4. **Isolated `src/features/foundation-demo/`:** Houses the architecture verification sandbox screen so it can be cleanly removed or replaced with the real Home screen once backend endpoints are integrated.
5. **Additional Theme Files (`elevation.ts`, `dimensions.ts`):** Added alongside `colors.ts`, `typography.ts`, `spacing.ts`, and `radius.ts` to cover cross-platform shadows, icon sizes, and touch-target dimensions cleanly.
