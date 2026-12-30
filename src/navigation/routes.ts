export const ROUTES = {
  TABS: '/(tabs)',
  HOME: '/(tabs)',
  EXPLORE: '/(tabs)/explore',
  CART: '/(tabs)/cart',
  PROFILE: '/(tabs)/profile',
  AUTH_LOGIN: '/(auth)/login',
  AUTH_REGISTER: '/(auth)/register',
  AUTH_FORGOT_PASSWORD: '/(auth)/forgot-password',
  AUTH_OTP: '/(auth)/otp',
  AUTH_RESET_PASSWORD: '/(auth)/reset-password',
  PRODUCTS: '/products',
  CATEGORIES: '/categories',
  BRANDS: '/brands',
  CHECKOUT: '/checkout',
  ORDERS: '/orders',
  DESIGN_SYSTEM: '/design-system',
} as const;

export function getProductDetailRoute(id: string): `/products/${string}` {
  return `/products/${encodeURIComponent(id)}`;
}
