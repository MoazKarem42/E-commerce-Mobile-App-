export const ROUTES = {
  TABS: '/(tabs)',
  HOME: '/(tabs)',
  EXPLORE: '/(tabs)/explore',
  CART: '/(tabs)/cart',
  WISHLIST: '/(tabs)/wishlist',
  PROFILE: '/(tabs)/profile',
  AUTH_LOGIN: '/(auth)/login',
  AUTH_REGISTER: '/(auth)/register',
  AUTH_FORGOT_PASSWORD: '/(auth)/forgot-password',
  AUTH_OTP: '/(auth)/otp',
  AUTH_RESET_PASSWORD: '/(auth)/reset-password',
  PRODUCTS: '/products',
  CATEGORIES: '/categories',
  BRANDS: '/brands',
  COUPONS: '/coupons',
  CHECKOUT: '/checkout',
  CHECKOUT_CONFIRMATION: '/checkout/confirmation',
  CHECKOUT_PAYMENT_RETURN: '/checkout/payment-return',
  ORDERS: '/orders',
  DESIGN_SYSTEM: '/design-system',
} as const;

export function getProductDetailRoute(id: string): `/products/${string}` {
  return `/products/${encodeURIComponent(id)}`;
}

export function checkoutConfirmationRoute(orderId: string) {
  return {
    pathname: ROUTES.CHECKOUT_CONFIRMATION,
    params: { orderId },
  } as const;
}

export function checkoutPaymentReturnRoute(orderId: string) {
  return {
    pathname: ROUTES.CHECKOUT_PAYMENT_RETURN,
    params: { orderId },
  } as const;
}
