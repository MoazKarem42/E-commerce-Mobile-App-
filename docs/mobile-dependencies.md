# Mobile Dependencies & Compatibility Guide

All native and Expo dependencies were resolved against **Expo SDK 58 (`expo@~58.1.5`)**, **React 19.3.0**, **React Native 0.88.2**, and **TypeScript 6.0.3** using `npx expo install` to guarantee binary and peer-dependency compatibility.

---

## Installing Future Packages Safely

Never blindly install native React Native libraries with raw `npm install`. Always use:

```bash
npx expo install <package-name>
# or using Expo Agent CLI:
npx @expo/agent-cli install <package-name>
```

For pure JavaScript libraries (no native code), `npx expo install` still works and validates compatibility. After adding any native library, check compatibility with:

```bash
npm run doctor
```

---

## Runtime Dependencies

### Core Framework & Navigation

| Package                              | Purpose                                                                                         |
| ------------------------------------ | ----------------------------------------------------------------------------------------------- |
| `expo`                               | Managed React Native runtime, tooling, and Continuous Native Generation (CNG).                  |
| `react`, `react-native`, `react-dom` | Core UI runtime (`react-dom` pinned to `19.3.0` to satisfy Expo Router peer deps).              |
| `expo-router`                        | File-based routing (`src/app/`), typed routes, `Stack.Protected`, and runtime `LocaleProvider`. |
| `expo-constants`                     | App metadata and runtime environment inspection.                                                |
| `expo-linking`                       | Deep linking and URL scheme (`mobileecommerce://`) handling.                                    |
| `expo-font`                          | Loading future custom Latin and Arabic brand fonts from `src/assets/fonts/`.                    |
| `expo-splash-screen`                 | Native splash screen configuration (`#0B0B0D` dark surface).                                    |
| `expo-status-bar`                    | Cross-platform status bar theming.                                                              |
| `expo-system-ui`                     | System root background color synchronization.                                                   |
| `react-native-screens`               | Native navigation screen primitives required by Expo Router.                                    |
| `react-native-safe-area-context`     | Safe-area inset handling for notches, status bars, and gesture bars.                            |

### API & State Management

| Package                           | Purpose                                                                                                   |
| --------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `axios`                           | Centralized HTTP client, request/response interceptors, timeouts, and error normalization.                |
| `@tanstack/react-query`           | Server-state caching, queries, mutations, pagination, infinite lists, retries, and background refetching. |
| `@reduxjs/toolkit`, `react-redux` | Client-side state store (session status, user preferences, transient UI feedback).                        |

### Forms & Validation

| Package               | Purpose                                                          |
| --------------------- | ---------------------------------------------------------------- |
| `react-hook-form`     | Performant uncontrolled/controlled form state management.        |
| `zod`                 | TypeScript-first schema validation.                              |
| `@hookform/resolvers` | Connects Zod schemas cleanly to React Hook Form (`zodResolver`). |

### Animations, Gestures & Lists

| Package                        | Purpose                                                                                             |
| ------------------------------ | --------------------------------------------------------------------------------------------------- |
| `react-native-reanimated` (v4) | UI-thread 60/120fps animations (powers `ToastHost`, sheets, micro-interactions).                    |
| `react-native-worklets`        | Required companion worklets runtime for Reanimated v4 on Expo SDK 58.                               |
| `react-native-gesture-handler` | Native gesture recognizer foundation required by navigation and bottom sheets.                      |
| `@gorhom/bottom-sheet` (v5)    | Production-ready gesture-driven bottom sheets for filters, variant selectors, and checkout pickers. |
| `@shopify/flash-list` (v2)     | High-performance recycled list renderer for large product grids and order lists.                    |

### UI, Media, Storage, Localization & Utilities

| Package                                     | Purpose                                                                             |
| ------------------------------------------- | ----------------------------------------------------------------------------------- |
| `lucide-react-native` + `react-native-svg`  | Crisp vector iconography across tabs, cards, buttons, and feedback states.          |
| `expo-image`                                | High-performance image component with memory/disk caching and smooth transitions.   |
| `expo-secure-store`                         | Hardware-backed encrypted storage (iOS Keychain / Android Keystore) for JWT tokens. |
| `@react-native-async-storage/async-storage` | Non-sensitive persistent storage for language and theme preferences.                |
| `expo-image-picker`                         | Native photo library and camera picker for profile avatars.                         |
| `expo-localization`                         | Device locale detection and native `supportedLocales` (`en`, `ar`) config plugin.   |
| `i18next`, `react-i18next`                  | Translation engine, pluralization, interpolation, and React hooks.                  |
| `@react-native-community/netinfo`           | Real-time network connectivity detection wired into TanStack Query `onlineManager`. |
| `date-fns`                                  | Lightweight modular date formatting utilities.                                      |

---

## Styling Decision: Why StyleSheet + Design Tokens (Without NativeWind)

We deliberately selected **React Native `StyleSheet` + centralized typed design tokens (`src/theme/`)** as the primary styling foundation:

1. Zero Metro/Babel/Tailwind version coupling across Expo SDK 58 + Reanimated v4 upgrades.
2. Full TypeScript autocompletion on colors, spacing, radius, typography, and elevation tokens.
3. Seamless runtime light/dark theming and RTL/LTR direction helpers without build-time CSS hacks.
4. No dependency on NativeWind v5 pre-release.

---

## Development Dependencies

| Package                                                        | Purpose                                                                          |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `typescript`, `@types/react`                                   | Strict static type checking.                                                     |
| `eslint`, `eslint-config-expo`                                 | Expo SDK 58 flat ESLint configuration + custom shared-to-feature boundary rules. |
| `prettier`, `eslint-config-prettier`, `eslint-plugin-prettier` | Consistent code formatting enforced through lint and format scripts.             |
