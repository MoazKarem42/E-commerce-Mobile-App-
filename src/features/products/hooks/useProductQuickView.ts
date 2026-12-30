import { createContext, useContext } from 'react';

import type { ProductQuickViewContextValue } from '../types/quick-view.types';

export const ProductQuickViewContext = createContext<ProductQuickViewContextValue | null>(null);

export function useProductQuickView(): ProductQuickViewContextValue {
  const context = useContext(ProductQuickViewContext);
  if (!context) {
    throw new Error('useProductQuickView must be used within a ProductQuickViewProvider');
  }
  return context;
}
