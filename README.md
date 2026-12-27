# Mobile Ecommerce — React Native (Expo) Foundation

Production-ready mobile foundation for a large-scale e-commerce application built with **Expo SDK 58**, **React Native**, **TypeScript**, and **Expo Router**, structured with **Layer-Based Architecture + Feature-Based Organization**.

## Tech Stack

- **Core:** Expo SDK 58, React Native 0.88, React 19, TypeScript (strict), Expo Router (`src/app/`)
- **API & Server State:** Axios (centralized interceptors + error normalization) + TanStack Query (NetInfo + AppState lifecycle)
- **Client State:** Redux Toolkit + React Redux (client-side state only)
- **Forms & Validation:** React Hook Form + Zod + `@hookform/resolvers`
- **Styling & UI:** React Native `StyleSheet` + centralized premium dark design tokens (`#0B0B0D` canvas, configurable accent, light/dark parity) + `lucide-react-native`
- **Animations & Gestures:** Reanimated v4, `react-native-worklets`, `react-native-gesture-handler`, `@gorhom/bottom-sheet`
- **Storage & Device:** Expo SecureStore (JWT), AsyncStorage (preferences), `expo-image`, `expo-image-picker`, `@shopify/flash-list`, `@react-native-community/netinfo`
- **Localization:** `i18next`, `react-i18next`, `expo-localization` with full Arabic (RTL) & English (LTR) support

## Quick Start

```bash
# 1. Copy environment variables template
cp .env.example .env

# 2. Install dependencies
npm install

# 3. Start Expo dev server
npm run start
```

Run on specific platforms:

```bash
npm run android
npm run ios
npm run web
```

## Available Scripts

| Script                 | Description                                                        |
| ---------------------- | ------------------------------------------------------------------ |
| `npm run start`        | Start Expo / Metro bundler                                         |
| `npm run start:clear`  | Start Metro with cleared cache                                     |
| `npm run android`      | Launch on Android emulator/device                                  |
| `npm run ios`          | Launch on iOS simulator/device (macOS)                             |
| `npm run web`          | Launch web preview                                                 |
| `npm run typecheck`    | Run strict TypeScript check (`tsc --noEmit`)                       |
| `npm run lint`         | Run Expo ESLint (including architecture boundary rules & Prettier) |
| `npm run lint:fix`     | Auto-fix lint issues                                               |
| `npm run format`       | Format codebase with Prettier                                      |
| `npm run format:check` | Verify Prettier formatting                                         |
| `npm run doctor`       | Verify Expo SDK & dependency compatibility (`npx expo-doctor`)     |

## Documentation

- [Mobile Architecture](docs/mobile-architecture.md)
- [Folder Structure](docs/mobile-folder-structure.md)
- [Dependencies & Compatibility](docs/mobile-dependencies.md)
- [Development Guide](docs/mobile-development-guide.md)
- [State Management](docs/mobile-state-management.md)
- [API Architecture](docs/mobile-api-architecture.md)
