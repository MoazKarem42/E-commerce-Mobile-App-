/**
 * Centralized hierarchical TanStack Query key conventions.
 *
 * Pattern:
 *   [feature, scope, ...params]
 *
 * Examples when real backend features are added:
 *   queryKeys.products.list({ page: 1, categoryId })
 *   queryKeys.products.detail(productId)
 *   queryClient.invalidateQueries({ queryKey: queryKeys.cart.all })
 */
export const queryKeys = {
  foundationDemo: {
    all: ['foundation-demo'] as const,
    diagnostic: (scenario: string) => ['foundation-demo', 'diagnostic', scenario] as const,
  },
  products: {
    all: ['products'] as const,
    lists: () => ['products', 'list'] as const,
    list: (filters: Record<string, unknown>) => ['products', 'list', filters] as const,
    infinite: (filters: Record<string, unknown>) => ['products', 'infinite', filters] as const,
    related: (categoryId: string, excludeId: string, limit = 6) =>
      ['products', 'related', categoryId, excludeId, limit] as const,
    details: () => ['products', 'detail'] as const,
    detail: (id: string) => ['products', 'detail', id] as const,
  },
  categories: {
    all: ['categories'] as const,
    lists: () => ['categories', 'list'] as const,
    list: (params: Record<string, unknown>) => ['categories', 'list', params] as const,
    infinite: (params: Record<string, unknown>) => ['categories', 'infinite', params] as const,
    detail: (id: string) => ['categories', 'detail', id] as const,
  },
  subCategories: {
    all: ['sub-categories'] as const,
    list: (params: Record<string, unknown>) => ['sub-categories', 'list', params] as const,
    detail: (id: string) => ['sub-categories', 'detail', id] as const,
  },
  brands: {
    all: ['brands'] as const,
    lists: () => ['brands', 'list'] as const,
    list: (params: Record<string, unknown>) => ['brands', 'list', params] as const,
    infinite: (params: Record<string, unknown>) => ['brands', 'infinite', params] as const,
    detail: (id: string) => ['brands', 'detail', id] as const,
  },
  cart: {
    all: ['cart'] as const,
  },
  wishlist: {
    all: ['wishlist'] as const,
  },
  orders: {
    all: ['orders'] as const,
    lists: () => ['orders', 'list'] as const,
    list: (params: Record<string, unknown>) => ['orders', 'list', params] as const,
    infinite: (limit = 10) => ['orders', 'infinite', limit] as const,
    detail: (id: string) => ['orders', 'detail', id] as const,
  },
  profile: {
    all: ['profile'] as const,
  },
  addresses: {
    all: ['addresses'] as const,
  },
  reviews: {
    all: ['reviews'] as const,
    byProduct: (productId: string) => ['reviews', 'product', productId] as const,
    listByProduct: (productId: string, params: Record<string, unknown>) =>
      ['reviews', 'product', productId, 'list', params] as const,
    infiniteByProduct: (productId: string, limit = 10) =>
      ['reviews', 'product', productId, 'infinite', limit] as const,
  },
  coupons: {
    all: ['coupons'] as const,
    lists: () => ['coupons', 'list'] as const,
    list: (params: Record<string, unknown>) => ['coupons', 'list', params] as const,
    detail: (id: string) => ['coupons', 'detail', id] as const,
  },
  blogs: {
    all: ['blogs'] as const,
    lists: () => ['blogs', 'list'] as const,
    list: (params: Record<string, unknown>) => ['blogs', 'list', params] as const,
    detail: (idOrSlug: string) => ['blogs', 'detail', idOrSlug] as const,
  },
} as const;
