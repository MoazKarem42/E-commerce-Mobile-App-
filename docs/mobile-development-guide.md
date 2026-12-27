# Mobile Development Guide

Practical day-to-day workflows for building features in this codebase, written for React / Next.js developers transitioning to React Native.

---

## 1. Running the Application

1. Copy the environment template:
   ```bash
   cp .env.example .env
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start Metro:
   ```bash
   npm run start
   # or clear Metro cache after config/Babel changes:
   npm run start:clear
   ```
4. Launch targets:
   - **Android:** `npm run android` (requires Android Emulator or USB device with Expo Go / dev build)
   - **iOS:** `npm run ios` (requires macOS with Xcode Simulator, or scan the QR code with Expo Go on a physical iPhone)
   - **Web preview:** `npm run web`

### Creating a Development Build (EAS)

When you add native modules outside Expo Go or want to test native RTL reload / push notifications / Store builds:

```bash
npx eas-cli@latest login
npx eas-cli@latest init
npx eas-cli@latest build --profile development --platform android
# or --platform ios
```

### Quality Gates (Run Before Every PR)

```bash
npm run typecheck
npm run lint
npm run format:check
npm run doctor
```

---

## 2. How to Create a New Feature

Create a folder inside `src/features/<feature-name>/` with only the subfolders it needs:

```
src/features/products/
├── components/
│   └── ProductListScreen.tsx
├── hooks/
│   └── useProductsQuery.ts
├── services/
│   └── products.service.ts
├── types/
│   └── product.types.ts
├── schemas/          # Optional (only when forms exist)
└── index.ts          # Public feature exports
```

---

## 3. How to Create a New Screen

Keep files inside `src/app/` **under ~15 lines** — no API calls, no complex hooks, no business logic.

```tsx
// src/app/products/index.tsx
import React from 'react';

import { ProductListScreen } from '@/features/products';

export default function ProductsIndexRoute() {
  return <ProductListScreen />;
}
```

For dynamic params (just like Next.js `[id]`):

```tsx
// src/app/products/[id].tsx
import { useLocalSearchParams } from 'expo-router';
import React from 'react';

import { ProductDetailScreen } from '@/features/products';

export default function ProductDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ProductDetailScreen productId={id} />;
}
```

---

## 4. How to Create an API Service

All HTTP requests go through `axiosInstance` inside `src/features/<feature>/services/`:

```ts
// src/features/products/services/products.service.ts
import { axiosInstance } from '@/api';
import type { PaginatedResponse, PaginationParams } from '@/types/common';

import type { Product } from '../types/product.types';

export async function getProducts(params: PaginationParams): Promise<PaginatedResponse<Product>> {
  // Replace path and response typing to match the real backend contract
  const response = await axiosInstance.get<PaginatedResponse<Product>>('/products', { params });
  return response.data;
}
```

Never attach JWT headers manually or `try/catch` raw `AxiosError` here — `src/api/interceptors.ts` already attaches `Authorization`, `Accept-Language`, and normalizes errors into `AppApiError`.

---

## 5. How to Create a TanStack Query Hook

Separate all React Query logic into feature hooks (`src/features/<feature>/hooks/`):

```ts
// src/features/products/hooks/useProductsQuery.ts
import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/services/query/query-keys';
import type { PaginationParams } from '@/types/common';

import { getProducts } from '../services/products.service';

export function useProductsQuery(params: PaginationParams) {
  return useQuery({
    queryKey: queryKeys.products.list(params),
    queryFn: () => getProducts(params),
  });
}
```

---

## 6. How to Create a Redux Slice (Client State Only)

Only create a Redux slice for genuine **client-side state** (UI filters, drawers, global preferences, local session flags — never server entity caches).

1. Create `src/store/slices/<name>.slice.ts` using `createSlice`.
2. Register the reducer in `src/store/root-reducer.ts`.
3. Consume with typed `useAppSelector` and `useAppDispatch` from `@/store/hooks`.

---

## 7. How to Create Reusable Components & Use Theme Tokens

- Business-agnostic primitives belong in `src/components/ui/`.
- Feature-specific cards/sections belong in `src/features/<feature>/components/`.
- Always consume tokens through `useAppTheme()` instead of hardcoding hex colors or pixel guesses:

```tsx
const { theme } = useAppTheme();
const { rowDirection } = useDirection();

<View
  style={{
    flexDirection: rowDirection,
    backgroundColor: theme.colors.surfaceElevated,
    borderRadius: theme.radius.md,
    padding: theme.spacing.lg,
    gap: theme.spacing.sm,
  }}
>
  <AppText variant="title" color="textPrimary">
    {title}
  </AppText>
</View>;
```

To change the global brand accent color, edit **`ACCENT_PALETTE`** in `src/theme/colors.ts`.

---

## 8. How to Build Typed Forms (React Hook Form + Zod)

1. Define a typed schema in `src/features/<feature>/schemas/`:
   ```ts
   import { z } from 'zod';

   export const addressSchema = z.object({
     city: z.string().trim().min(2, 'City is required'),
   });
   export type AddressFormValues = z.infer<typeof addressSchema>;
   ```
2. Bind it with `zodResolver` and render `ControlledTextInput`:
   ```tsx
   const { control, handleSubmit } = useForm<AddressFormValues>({
     resolver: zodResolver(addressSchema),
     defaultValues: { city: '' },
   });

   <ControlledTextInput control={control} name="city" label={t('address.city')} />;
   ```

---

## 9. How to Add Translations & Support Arabic RTL

1. Add matching keys to BOTH `src/localization/locales/en/common.json` and `src/localization/locales/ar/common.json`.
2. Use `const { t } = useTranslation();` — never hardcode user-visible strings in JSX.
3. For horizontal rows and directional arrows, use `useDirection()`:
   - `rowDirection` (`'row'` in EN, `'row-reverse'` in AR)
   - `textAlign` (`'left'` in EN, `'right'` in AR — already handled automatically by `<AppText>` and `<AppTextInput>`)
   - `isRTL` for flipping directional icons (`ArrowRight` vs `ArrowLeft`).
4. **Adding Custom Arabic Fonts Later:**
   - Drop `.ttf`/`.otf` files into `src/assets/fonts/`.
   - Load them with `useFonts` from `expo-font` inside `src/app/_layout.tsx` before hiding the splash screen.
   - Update `fontFamilies.ar` in `src/theme/typography.ts`.

---

## 10. How to Handle Errors

- **Query / Fetch Errors:** Render `<ErrorState error={query.error} onRetry={query.refetch} />`. It automatically translates normalized `AppApiError` codes (`NETWORK_ERROR`, `TIMEOUT_ERROR`, `SERVER_ERROR`, etc.).
- **Mutation / Action Feedback:** Use `const { notify } = useToast();` for transient toast notifications.
- **Validation Errors (`400`/`422`):** Inspect `error.fieldErrors` on `AppApiError` and map to React Hook Form via `setError(field, { message })`.
- **Auth Errors (`401` / `403` Deactivated):** Handled globally in `src/providers/AppProviders.tsx` via `setupApiInterceptors` — do not duplicate logout/redirect logic inside screens.

---

## 11. Daily React Native Gotchas for React Web Developers

| Web Habit                            | React Native Reality in This Project                                                                                 |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| Wrapping text in `<div>Hello</div>`  | All strings MUST be inside `<Text>` / `<AppText>` — bare text inside `<View>` crashes RN.                            |
| `onClick`                            | Use `onPress` on `<Pressable>` / `<AppButton>`.                                                                      |
| `overflow-y: auto`                   | `<View>` does not scroll; use `<ScreenContainer scroll>` for forms/pages or `FlashList` for large lists.             |
| `localStorage.setItem('token', ...)` | Never! Use `authTokenService` (Expo SecureStore) for tokens and `asyncStorageService` for non-sensitive preferences. |
| `window.addEventListener('online')`  | Use `useNetworkStatus()` / `netInfoService` (`@react-native-community/netinfo`).                                     |
| `100vh` / fixed headers              | Use `flex: 1` and `ScreenContainer` (`SafeAreaView`) so notches and gesture bars never clip UI.                      |
