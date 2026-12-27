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
    details: () => ['products', 'detail'] as const,
    detail: (id: string) => ['products', 'detail', id] as const,
  },
  categories: {
    all: ['categories'] as const,
  },
  brands: {
    all: ['brands'] as const,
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
    detail: (id: string) => ['orders', 'detail', id] as const,
  },
  profile: {
    all: ['profile'] as const,
  },
  addresses: {
    all: ['addresses'] as const,
  },
  reviews: {
    byProduct: (productId: string) => ['reviews', 'product', productId] as const,
  },
  blogs: {
    all: ['blogs'] as const,
  },
} as const;
