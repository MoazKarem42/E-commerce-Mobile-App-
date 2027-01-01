import { DEFAULT_PAGE_LIMIT } from '@/constants/pagination';

export const queryKeys = {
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
    infinite: (params: Record<string, unknown>) => ['sub-categories', 'infinite', params] as const,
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
    infinite: (limit = DEFAULT_PAGE_LIMIT) => ['orders', 'infinite', limit] as const,
    detail: (id: string) => ['orders', 'detail', id] as const,
    adminLists: () => ['orders', 'admin', 'list'] as const,
    adminList: (params: Record<string, unknown>) => ['orders', 'admin', 'list', params] as const,
    adminInfinite: (params: Record<string, unknown>) =>
      ['orders', 'admin', 'infinite', params] as const,
  },
  profile: {
    all: ['profile'] as const,
  },
  addresses: {
    all: ['addresses'] as const,
  },
  reviews: {
    all: ['reviews'] as const,
    latest: (limit = DEFAULT_PAGE_LIMIT) => ['reviews', 'latest', limit] as const,
    byProduct: (productId: string) => ['reviews', 'product', productId] as const,
    listByProduct: (productId: string, params: Record<string, unknown>) =>
      ['reviews', 'product', productId, 'list', params] as const,
    infiniteByProduct: (productId: string, limit = DEFAULT_PAGE_LIMIT) =>
      ['reviews', 'product', productId, 'infinite', limit] as const,
    adminLists: () => ['reviews', 'admin', 'list'] as const,
    adminList: (params: Record<string, unknown>) => ['reviews', 'admin', 'list', params] as const,
    adminInfinite: (params: Record<string, unknown>) =>
      ['reviews', 'admin', 'infinite', params] as const,
    detail: (id: string) => ['reviews', 'detail', id] as const,
  },
  coupons: {
    all: ['coupons'] as const,
    lists: () => ['coupons', 'list'] as const,
    list: (params: Record<string, unknown>) => ['coupons', 'list', params] as const,
    infinite: (params: Record<string, unknown>) => ['coupons', 'infinite', params] as const,
    detail: (id: string) => ['coupons', 'detail', id] as const,
  },
  blogs: {
    all: ['blogs'] as const,
    lists: () => ['blogs', 'list'] as const,
    list: (params: Record<string, unknown>) => ['blogs', 'list', params] as const,
    infinite: (params: Record<string, unknown>) => ['blogs', 'infinite', params] as const,
    detail: (idOrSlug: string) => ['blogs', 'detail', idOrSlug] as const,
  },
  content: {
    all: ['content'] as const,
    about: () => ['content', 'about'] as const,
    faqs: () => ['content', 'faqs'] as const,
    settings: () => ['content', 'settings'] as const,
  },
  admin: {
    all: ['admin'] as const,
    dashboard: () => ['admin', 'dashboard'] as const,
    counts: () => ['admin', 'dashboard', 'counts'] as const,
    recentOrdersAll: () => ['admin', 'dashboard', 'recent-orders'] as const,
    recentOrders: (limit = 5) => ['admin', 'dashboard', 'recent-orders', limit] as const,
    users: {
      all: () => ['admin', 'users'] as const,
      lists: () => ['admin', 'users', 'list'] as const,
      list: (params: Record<string, unknown>) => ['admin', 'users', 'list', params] as const,
      infinite: (params: Record<string, unknown>) =>
        ['admin', 'users', 'infinite', params] as const,
      detail: (id: string) => ['admin', 'users', 'detail', id] as const,
    },
    contacts: {
      all: () => ['admin', 'contacts'] as const,
      lists: () => ['admin', 'contacts', 'list'] as const,
      list: (params: Record<string, unknown>) => ['admin', 'contacts', 'list', params] as const,
      detail: (id: string) => ['admin', 'contacts', 'detail', id] as const,
    },
  },
} as const;
