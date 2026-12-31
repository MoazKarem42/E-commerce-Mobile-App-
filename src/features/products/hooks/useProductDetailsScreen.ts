import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { mapCartError, useAddToCartMutation } from '@/features/cart';
import { mapWishlistError, useToggleWishlistMutation, useWishlistIds } from '@/features/wishlist';
import { useDirection } from '@/hooks/useDirection';
import { useToast } from '@/hooks/useToast';
import { getProductDetailRoute, getProductReviewsRoute, ROUTES } from '@/navigation/routes';
import { useAuthSession } from '@/navigation/useAuthSession';
import { formatTimestamp } from '@/utils/format';

import { PRODUCTS_DEFAULTS } from '../constants';
import { getEffectivePrice, getRefId, getRefName, getUniqueGalleryImages } from '../services';
import type { ProductListItemDto } from '../types';
import { mapProductsApiError } from './products-error-mapper';
import { useProductDetailQuery } from './useProductDetailQuery';
import { useProductQuickView } from './useProductQuickView';
import { useProductReviewsQuery } from './useProductReviewsQuery';
import { useRelatedProductsQuery } from './useRelatedProductsQuery';

function readSingleParam(value: string | string[] | undefined): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  const trimmed = raw?.trim();
  return trimmed ? trimmed : undefined;
}

function formatReviewDate(value: string | undefined, language: 'en' | 'ar'): string {
  if (!value) {
    return '—';
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return '—';
  }
  try {
    return new Intl.DateTimeFormat(language === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(parsed);
  } catch {
    return formatTimestamp(parsed, 'MMM d, yyyy');
  }
}

export function useProductDetailsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { language } = useDirection();
  const { notify } = useToast();
  const { isAuthenticated, setPendingRedirect } = useAuthSession();

  const rawParams = useLocalSearchParams<{ id?: string | string[] }>();
  const productId = readSingleParam(rawParams.id);

  const wishlistIds = useWishlistIds();
  const toggleWishlistMutation = useToggleWishlistMutation();
  const addToCartMutation = useAddToCartMutation();
  const { openQuickView } = useProductQuickView();

  const [colorByProduct, setColorByProduct] = useState<Record<string, string>>({});
  const [qtyByProduct, setQtyByProduct] = useState<Record<string, number>>({});
  const [expandedByProduct, setExpandedByProduct] = useState<Record<string, boolean>>({});
  const [isRefreshing, setIsRefreshing] = useState(false);

  const detailQuery = useProductDetailQuery(productId);
  const product = detailQuery.data;

  const categoryId = getRefId(product?.category);
  const brandName = getRefName(product?.brand);
  const categoryName = getRefName(product?.category);
  const subCategoryName = getRefName(product?.subCategory);

  const reviewsQuery = useProductReviewsQuery(productId, {
    page: 1,
    limit: PRODUCTS_DEFAULTS.REVIEWS_PREVIEW_LIMIT,
  });

  const relatedQuery = useRelatedProductsQuery(
    categoryId,
    productId,
    PRODUCTS_DEFAULTS.RELATED_LIMIT,
  );

  const availableColors = product?.availableColors ?? [];
  const storedColor = productId ? colorByProduct[productId] : undefined;
  const selectedColor =
    storedColor && availableColors.includes(storedColor) ? storedColor : availableColors[0];

  const isDescriptionExpanded = Boolean(productId && expandedByProduct[productId]);

  const galleryImages = useMemo(
    () => getUniqueGalleryImages(product?.imageCover, product?.images),
    [product?.imageCover, product?.images],
  );

  const priceInfo = useMemo(
    () =>
      product
        ? getEffectivePrice(product)
        : { currentPrice: 0, originalPrice: undefined, discountPercent: undefined },
    [product],
  );

  const outOfStock = (product?.quantity ?? 0) <= 0;
  const maxQuantity = Math.max(1, product?.quantity ?? 1);
  const storedQuantity = productId ? qtyByProduct[productId] : undefined;
  const quantity = Math.min(Math.max(1, storedQuantity ?? 1), maxQuantity);
  const isLowStock =
    !outOfStock &&
    product !== undefined &&
    product.quantity <= PRODUCTS_DEFAULTS.LOW_STOCK_THRESHOLD;

  const formattedReviews = useMemo(() => {
    const items = reviewsQuery.data?.items ?? [];
    return items.slice(0, PRODUCTS_DEFAULTS.REVIEWS_PREVIEW_LIMIT).map((item) => ({
      id: item._id,
      authorName: getRefName(item.user) ?? t('common.guest'),
      date: formatReviewDate(item.createdAt, language),
      rating: item.rating,
      body: item.review,
    }));
  }, [language, reviewsQuery.data?.items, t]);

  const relatedProducts = relatedQuery.data ?? [];

  const mappedError = useMemo(
    () => (detailQuery.isError ? mapProductsApiError(detailQuery.error, t, 'detail') : undefined),
    [detailQuery.error, detailQuery.isError, t],
  );

  const isMissingId = !productId;
  const isNotFound = isMissingId || Boolean(mappedError?.isNotFound);
  const isInitialLoading = !isMissingId && detailQuery.isPending && !product;

  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.PRODUCTS);
  }, [router]);

  const handleSelectColor = useCallback(
    (color: string) => {
      if (!productId) {
        return;
      }
      setColorByProduct((prev) => ({ ...prev, [productId]: color }));
    },
    [productId],
  );

  const handleQuantityChange = useCallback(
    (next: number) => {
      if (!productId) {
        return;
      }
      const clamped = Math.min(Math.max(1, next), maxQuantity);
      setQtyByProduct((prev) => ({ ...prev, [productId]: clamped }));
    },
    [maxQuantity, productId],
  );

  const handleToggleDescription = useCallback(() => {
    if (!productId) {
      return;
    }
    setExpandedByProduct((prev) => ({ ...prev, [productId]: !prev[productId] }));
  }, [productId]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await Promise.allSettled([
        detailQuery.refetch(),
        reviewsQuery.refetch(),
        ...(categoryId ? [relatedQuery.refetch()] : []),
      ]);
    } finally {
      setIsRefreshing(false);
    }
  }, [categoryId, detailQuery, relatedQuery, reviewsQuery]);

  const handleRetry = useCallback(() => {
    void detailQuery.refetch();
  }, [detailQuery]);

  const isWishlisted = Boolean(productId && wishlistIds.has(productId));
  const isAddingToCart = addToCartMutation.isPending;

  const redirectToLogin = useCallback(() => {
    const returnTo = productId ? getProductDetailRoute(productId) : ROUTES.PRODUCTS;
    setPendingRedirect(returnTo);
    router.push({ pathname: ROUTES.AUTH_LOGIN, params: { returnTo } });
  }, [productId, router, setPendingRedirect]);

  const toggleProductInWishlist = useCallback(
    (target: {
      _id: string;
      title: string;
      imageCover?: string;
      price: number;
      priceAfterDiscount?: number;
    }) => {
      if (!isAuthenticated) {
        redirectToLogin();
        return;
      }

      const isCurrentlyWishlisted = wishlistIds.has(target._id);
      toggleWishlistMutation.mutate(
        {
          productId: target._id,
          isCurrentlyWishlisted,
          productSnapshot: {
            _id: target._id,
            title: target.title,
            imageCover: target.imageCover,
            price: target.price,
            priceAfterDiscount: target.priceAfterDiscount,
          },
        },
        {
          onSuccess: () => {
            notify(
              t(
                isCurrentlyWishlisted ? 'wishlist.removedFromWishlist' : 'wishlist.addedToWishlist',
              ),
              { tone: 'success' },
            );
          },
          onError: (error) => {
            const mapped = mapWishlistError(error, t);
            notify(mapped.message, {
              tone: mapped.isAlreadyInWishlist ? 'info' : 'error',
            });
          },
        },
      );
    },
    [isAuthenticated, notify, redirectToLogin, t, toggleWishlistMutation, wishlistIds],
  );

  const handleToggleWishlist = useCallback(() => {
    if (!product) {
      return;
    }
    toggleProductInWishlist(product);
  }, [product, toggleProductInWishlist]);

  const handleToggleRelatedWishlist = useCallback(
    (related: ProductListItemDto) => {
      toggleProductInWishlist(related);
    },
    [toggleProductInWishlist],
  );

  const handleAddToCart = useCallback(() => {
    if (outOfStock || !product || isAddingToCart) {
      return;
    }
    if (!isAuthenticated) {
      redirectToLogin();
      return;
    }
    addToCartMutation.mutate(
      {
        product: product._id,
        quantity,
        color: selectedColor ?? undefined,
      },
      {
        onSuccess: () => {
          notify(t('cart.addedToCart'), { tone: 'success' });
        },
        onError: (error) => {
          notify(mapCartError(error, t).message, { tone: 'error' });
        },
      },
    );
  }, [
    addToCartMutation,
    isAddingToCart,
    isAuthenticated,
    notify,
    outOfStock,
    product,
    quantity,
    redirectToLogin,
    selectedColor,
    t,
  ]);

  const handleSeeAllReviews = useCallback(() => {
    if (!productId) {
      return;
    }
    router.push(getProductReviewsRoute(productId) as Href);
  }, [productId, router]);

  const handleQuickViewRelatedProduct = useCallback(
    (related: ProductListItemDto) => {
      openQuickView(related);
    },
    [openQuickView],
  );

  const handleRelatedProductPress = useCallback(
    (id: string) => {
      router.push(getProductDetailRoute(id) as Href);
    },
    [router],
  );

  return {
    productId,
    product,
    galleryImages,
    brandName,
    categoryName,
    subCategoryName,
    priceInfo,
    outOfStock,
    isLowStock,
    maxQuantity,
    selectedColor,
    quantity,
    isDescriptionExpanded,
    formattedReviews,
    isReviewsLoading: reviewsQuery.isPending,
    isReviewsError: reviewsQuery.isError,
    relatedProducts,
    wishlistIds,
    isWishlisted,
    isAddingToCart,
    isRefreshing,
    isInitialLoading,
    isNotFound,
    isErrorState: detailQuery.isError && !isNotFound,
    errorMessage: mappedError?.message,
    handlers: {
      handleBack,
      handleSelectColor,
      handleQuantityChange,
      handleToggleDescription,
      handleRefresh,
      handleRetry,
      handleToggleWishlist,
      handleToggleRelatedWishlist,
      handleAddToCart,
      handleSeeAllReviews,
      handleRelatedProductPress,
      handleQuickViewRelatedProduct,
    },
  };
}
