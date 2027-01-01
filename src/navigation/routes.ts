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
  ADDRESSES: '/addresses',
  PROFILE_EDIT: '/profile/edit',
  PROFILE_CHANGE_PASSWORD: '/profile/change-password',
  BLOGS: '/blogs',
  ABOUT: '/content/about',
  FAQS: '/content/faqs',
  CONTACT_SUPPORT: '/content/contact',
  PRIVACY_POLICY: '/content/privacy',
  TERMS_CONDITIONS: '/content/terms',
  DESIGN_SYSTEM: '/design-system',
  ADMIN: '/admin',
  ADMIN_PRODUCTS: '/admin/products',
  ADMIN_PRODUCT_FORM: '/admin/products/form',
  ADMIN_CATEGORIES: '/admin/categories',
  ADMIN_CATEGORY_FORM: '/admin/categories/form',
  ADMIN_BRANDS: '/admin/brands',
  ADMIN_BRAND_FORM: '/admin/brands/form',
  ADMIN_ORDERS: '/admin/orders',
  ADMIN_COUPONS: '/admin/coupons',
  ADMIN_COUPON_FORM: '/admin/coupons/form',
  ADMIN_CUSTOMERS: '/admin/customers',
  ADMIN_REVIEWS: '/admin/reviews',
  ADMIN_BLOGS: '/admin/blogs',
  ADMIN_BLOG_FORM: '/admin/blogs/form',
  ADMIN_CONTENT: '/admin/content',
  ADMIN_CONTENT_ABOUT: '/admin/content/about',
  ADMIN_CONTENT_FAQS: '/admin/content/faqs',
  ADMIN_CONTENT_FAQ_FORM: '/admin/content/faqs/form',
  ADMIN_CONTENT_CONTACT: '/admin/content/contact',
  ADMIN_CONTENT_TERMS: '/admin/content/terms',
  ADMIN_CONTENT_PRIVACY: '/admin/content/privacy',
  ADMIN_SETTINGS: '/admin/settings',
  ADMIN_SETTINGS_STORE: '/admin/settings/store',
  ADMIN_SETTINGS_APP: '/admin/settings/app',
} as const;

export function getProductDetailRoute(id: string): `/products/${string}` {
  return `/products/${encodeURIComponent(id)}`;
}

export function getOrderDetailRoute(id: string): `/orders/${string}` {
  return `/orders/${encodeURIComponent(id)}`;
}

export function getProductReviewsRoute(productId: string): `/reviews/${string}` {
  return `/reviews/${encodeURIComponent(productId)}`;
}

export function getBlogDetailRoute(idOrSlug: string): `/blogs/${string}` {
  return `/blogs/${encodeURIComponent(idOrSlug)}`;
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

export function adminProductFormRoute(id?: string) {
  return {
    pathname: ROUTES.ADMIN_PRODUCT_FORM,
    params: id ? { id } : {},
  } as const;
}

export function adminCategoryFormRoute(params?: {
  id?: string;
  type?: 'category' | 'subcategory';
  categoryId?: string;
}) {
  return {
    pathname: ROUTES.ADMIN_CATEGORY_FORM,
    params: params ?? {},
  } as const;
}

export function adminBrandFormRoute(id?: string) {
  return {
    pathname: ROUTES.ADMIN_BRAND_FORM,
    params: id ? { id } : {},
  } as const;
}

export function adminOrderDetailRoute(id: string): `/admin/orders/${string}` {
  return `/admin/orders/${encodeURIComponent(id)}`;
}

export function adminCouponFormRoute(id?: string) {
  return {
    pathname: ROUTES.ADMIN_COUPON_FORM,
    params: id ? { id } : {},
  } as const;
}

export function adminCustomerDetailRoute(id: string): `/admin/customers/${string}` {
  return `/admin/customers/${encodeURIComponent(id)}`;
}

export function adminBlogFormRoute(id?: string) {
  return {
    pathname: ROUTES.ADMIN_BLOG_FORM,
    params: id ? { id } : {},
  } as const;
}

export function adminFaqFormRoute(id?: string) {
  return {
    pathname: ROUTES.ADMIN_CONTENT_FAQ_FORM,
    params: id ? { id } : {},
  } as const;
}
