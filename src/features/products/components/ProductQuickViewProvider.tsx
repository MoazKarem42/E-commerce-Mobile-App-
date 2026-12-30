import React, { useCallback, useMemo, useState } from 'react';

import { ProductQuickViewContext } from '../hooks/useProductQuickView';
import type { QuickViewProductInput } from '../types/quick-view.types';
import { ProductQuickViewModal } from './ProductQuickViewModal';

export interface ProductQuickViewProviderProps {
  children: React.ReactNode;
}

export function ProductQuickViewProvider({ children }: ProductQuickViewProviderProps) {
  const [activeProduct, setActiveProduct] = useState<QuickViewProductInput | null>(null);

  const openQuickView = useCallback((product: QuickViewProductInput) => {
    setActiveProduct(product);
  }, []);

  const closeQuickView = useCallback(() => {
    setActiveProduct(null);
  }, []);

  const value = useMemo(
    () => ({
      openQuickView,
      closeQuickView,
    }),
    [closeQuickView, openQuickView],
  );

  return (
    <ProductQuickViewContext.Provider value={value}>
      {children}
      <ProductQuickViewModal product={activeProduct} onClose={closeQuickView} />
    </ProductQuickViewContext.Provider>
  );
}
