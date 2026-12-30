import { type Href, router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { ColorOption } from '@/components/commerce/ColorSelector';
import { mapCartError, useAddToCartMutation } from '@/features/cart';
import { useToast } from '@/hooks/useToast';
import { getProductDetailRoute, ROUTES } from '@/navigation/routes';
import { useAuthSession } from '@/navigation/useAuthSession';

import { PRODUCTS_DEFAULTS } from '../constants';
import { getEffectivePrice, getRefName, resolveColorHex } from '../services';
import type { QuickViewProductInput } from '../types/quick-view.types';
import { useProductDetailQuery } from './useProductDetailQuery';

export interface UseProductQuickViewModalOptions {
  product: QuickViewProductInput | null;
  onClose: () => void;
}

export function useProductQuickViewModal({ product, onClose }: UseProductQuickViewModalOptions) {
  const { t } = useTranslation();
  const { notify } = useToast();
  const { isAuthenticated, setPendingRedirect } = useAuthSession();
  const addToCartMutation = useAddToCartMutation();

  const [activeSessionProduct, setActiveSessionProduct] = useState<QuickViewProductInput | null>(
    product,
  );
  const [displayProduct, setDisplayProduct] = useState<QuickViewProductInput | null>(product);
  const [selectedColor, setSelectedColor] = useState<string | undefined>(undefined);
  const [quantity, setQuantity] = useState(1);

  if (product !== activeSessionProduct) {
    setActiveSessionProduct(product);
    if (product) {
      setDisplayProduct(product);
      setQuantity(1);
      setSelectedColor(undefined);
    }
  }

  const isOpen = Boolean(product);
  const detailQuery = useProductDetailQuery(product?._id);
  const detail = detailQuery.data?._id === displayProduct?._id ? detailQuery.data : undefined;

  const activeProduct = displayProduct;
  const activeProductId = activeProduct?._id;

  const availableColors = useMemo(() => {
    const colors = detail?.availableColors ?? activeProduct?.availableColors ?? [];
    return colors.filter((color) => color.trim().length > 0);
  }, [activeProduct?.availableColors, detail?.availableColors]);

  const colorOptions = useMemo<ColorOption[]>(
    () =>
      availableColors.map((color) => ({
        id: color,
        label: color,
        colorHex: resolveColorHex(color),
      })),
    [availableColors],
  );

  const resolvedSelectedColor = useMemo(() => {
    if (availableColors.length === 0) {
      return undefined;
    }
    return selectedColor && availableColors.includes(selectedColor)
      ? selectedColor
      : availableColors[0];
  }, [availableColors, selectedColor]);

  const rawPrice = detail?.price ?? activeProduct?.price ?? 0;
  const rawPriceAfterDiscount = detail?.priceAfterDiscount ?? activeProduct?.priceAfterDiscount;
  const priceInfo = useMemo(
    () => getEffectivePrice({ price: rawPrice, priceAfterDiscount: rawPriceAfterDiscount }),
    [rawPrice, rawPriceAfterDiscount],
  );

  const stockQuantity = detail?.quantity ?? activeProduct?.quantity;
  const hasKnownStock = typeof stockQuantity === 'number';
  const outOfStock = hasKnownStock && stockQuantity <= 0;
  const isLowStock =
    hasKnownStock && !outOfStock && stockQuantity <= PRODUCTS_DEFAULTS.LOW_STOCK_THRESHOLD;
  const maxQuantity = outOfStock ? 1 : hasKnownStock ? Math.max(1, stockQuantity) : 99;
  const clampedQuantity = Math.min(Math.max(1, quantity), maxQuantity);
  const hasReachedMaxStock = hasKnownStock && !outOfStock && clampedQuantity >= stockQuantity;

  const rawBrand =
    detail?.brand ?? (activeProduct && 'brand' in activeProduct ? activeProduct.brand : undefined);
  const rawCategory =
    detail?.category ??
    (activeProduct && 'category' in activeProduct ? activeProduct.category : undefined);
  const brandName = getRefName(rawBrand);
  const categoryName = getRefName(rawCategory);

  const imageUri = detail?.imageCover ?? activeProduct?.imageCover;
  const title = detail?.title ?? activeProduct?.title ?? '';
  const ratingsAverage = detail?.ratingsAverage ?? activeProduct?.ratingsAverage;
  const ratingsQuantity = detail?.ratingsQuantity ?? activeProduct?.ratingsQuantity;

  const handleSelectColor = useCallback((color: string) => {
    setSelectedColor(color);
  }, []);

  const handleQuantityChange = useCallback(
    (next: number) => {
      setQuantity(Math.min(Math.max(1, next), maxQuantity));
    },
    [maxQuantity],
  );

  const handleViewFullDetails = useCallback(() => {
    if (!activeProductId) {
      return;
    }
    const target = getProductDetailRoute(activeProductId) as Href;
    onClose();
    router.push(target);
  }, [activeProductId, onClose]);

  const handleAddToCart = useCallback(async () => {
    if (!activeProductId || outOfStock) {
      return;
    }

    if (!isAuthenticated) {
      const returnTo = getProductDetailRoute(activeProductId);
      onClose();
      setPendingRedirect(returnTo);
      notify(t('quickView.signInRequired'), { tone: 'info' });
      router.push({ pathname: ROUTES.AUTH_LOGIN, params: { returnTo } });
      return;
    }

    if (colorOptions.length > 0 && !resolvedSelectedColor) {
      notify(t('quickView.selectColorRequired'), { tone: 'warning' });
      return;
    }

    try {
      await addToCartMutation.mutateAsync({
        product: activeProductId,
        quantity: clampedQuantity,
        ...(resolvedSelectedColor ? { color: resolvedSelectedColor } : {}),
      });
      notify(t('quickView.addedToCart'), { tone: 'success' });
      onClose();
    } catch (error) {
      const mapped = mapCartError(error, t);
      notify(mapped.message, { tone: 'error' });
    }
  }, [
    activeProductId,
    addToCartMutation,
    clampedQuantity,
    colorOptions.length,
    isAuthenticated,
    notify,
    onClose,
    outOfStock,
    resolvedSelectedColor,
    setPendingRedirect,
    t,
  ]);

  return {
    visible: isOpen,
    hasProduct: Boolean(activeProduct),
    title,
    imageUri,
    brandName,
    categoryName,
    ratingsAverage,
    ratingsQuantity,
    priceInfo,
    stockQuantity,
    hasKnownStock,
    outOfStock,
    isLowStock,
    maxQuantity,
    hasReachedMaxStock,
    colorOptions,
    selectedColor: resolvedSelectedColor,
    quantity: clampedQuantity,
    isAddingToCart: addToCartMutation.isPending,
    handleSelectColor,
    handleQuantityChange,
    handleAddToCart,
    handleViewFullDetails,
  };
}
