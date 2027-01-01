import * as Clipboard from 'expo-clipboard';
import { type Href, router } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCurrentUserQuery } from '@/features/auth';
import { type BlogDto, useBlogsQuery } from '@/features/blogs';
import { type BrandDto, useBrandsQuery } from '@/features/brands';
import { type CategoryDto, useCategoriesQuery } from '@/features/categories';
import {
  type ProductListItemDto,
  useProductQuickView,
  useProductsQuery,
} from '@/features/products';
import { type ReviewDto, useLatestReviewsQuery } from '@/features/reviews';
import { mapWishlistError, useToggleWishlistMutation, useWishlistIds } from '@/features/wishlist';
import { useDirection } from '@/hooks/useDirection';
import { useToast } from '@/hooks/useToast';
import { getBlogDetailRoute, getProductDetailRoute, ROUTES } from '@/navigation/routes';
import { useAuthSession } from '@/navigation/useAuthSession';
import type { AppLanguage } from '@/types/common';
import { formatTimestamp } from '@/utils/format';

import { HOME_LIMITS } from '../constants';
import type { CouponDto } from '../types';
import { useCouponsQuery } from './useCouponsQuery';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function formatLocalizedDate(isoDate: string, language: AppLanguage): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return '—';
  }
  try {
    return new Intl.DateTimeFormat(language === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(parsed);
  } catch {
    return formatTimestamp(parsed, 'MMM d, yyyy');
  }
}

function isCouponExpiringSoon(expireIso: string): boolean {
  const expireMs = new Date(expireIso).getTime();
  if (Number.isNaN(expireMs)) {
    return false;
  }
  const remainingMs = expireMs - Date.now();
  return remainingMs > 0 && remainingMs <= HOME_LIMITS.COUPON_EXPIRING_SOON_DAYS * MS_PER_DAY;
}

function chunkIntoRows<T>(items: readonly T[], columns: number): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += columns) {
    rows.push(items.slice(i, i + columns));
  }
  return rows;
}

export function useHomeScreen() {
  const { t } = useTranslation();
  const { language, changeLanguage } = useDirection();
  const { notify } = useToast();
  const { isAuthenticated, setPendingRedirect } = useAuthSession();

  const [searchQuery, setSearchQuery] = useState('');
  const [copiedCouponId, setCopiedCouponId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const wishlistIds = useWishlistIds();
  const toggleWishlistMutation = useToggleWishlistMutation();
  const { openQuickView } = useProductQuickView();

  const currentUserQuery = useCurrentUserQuery();
  const categoriesQuery = useCategoriesQuery({ page: 1, limit: HOME_LIMITS.CATEGORIES });
  const productsQuery = useProductsQuery({ page: 1, limit: HOME_LIMITS.CATALOG_SLICE });
  const brandsQuery = useBrandsQuery({ page: 1, limit: HOME_LIMITS.BRANDS });
  const couponsQuery = useCouponsQuery({ limit: HOME_LIMITS.COUPONS });
  const reviewsQuery = useLatestReviewsQuery(HOME_LIMITS.REVIEWS);
  const blogsQuery = useBlogsQuery({ page: 1, limit: HOME_LIMITS.BLOGS });

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const currentUser = currentUserQuery.data;
  const greeting = currentUser?.name
    ? t('home.greetingUser', { name: currentUser.name })
    : t('home.greetingGuest');

  const categories = useMemo(
    () => categoriesQuery.data?.items ?? [],
    [categoriesQuery.data?.items],
  );
  const catalogProducts = useMemo(
    () => productsQuery.data?.items ?? [],
    [productsQuery.data?.items],
  );
  const featuredProducts = useMemo(
    () => catalogProducts.slice(0, HOME_LIMITS.PRODUCTS),
    [catalogProducts],
  );
  const bestSellerProducts = useMemo(
    () =>
      [...catalogProducts]
        .sort((a, b) => (b.sold ?? 0) - (a.sold ?? 0))
        .slice(0, HOME_LIMITS.PRODUCTS),
    [catalogProducts],
  );
  const topRatedProducts = useMemo(
    () =>
      [...catalogProducts]
        .sort((a, b) => {
          const ratingDiff = (b.ratingsAverage ?? 0) - (a.ratingsAverage ?? 0);
          if (ratingDiff !== 0) {
            return ratingDiff;
          }
          return (b.ratingsQuantity ?? 0) - (a.ratingsQuantity ?? 0);
        })
        .slice(0, HOME_LIMITS.PRODUCTS),
    [catalogProducts],
  );
  const spotlightCategory = useMemo(
    () => categories.find((category) => Boolean(category.image?.trim())) ?? categories[0] ?? null,
    [categories],
  );
  const brands = useMemo(() => brandsQuery.data?.items ?? [], [brandsQuery.data?.items]);
  const brandRows = useMemo(() => chunkIntoRows(brands, HOME_LIMITS.BRAND_COLUMNS), [brands]);
  const coupons = useMemo(() => couponsQuery.data ?? [], [couponsQuery.data]);
  const reviews = useMemo(() => reviewsQuery.data?.items ?? [], [reviewsQuery.data?.items]);
  const blogs = useMemo(() => blogsQuery.data?.items ?? [], [blogsQuery.data?.items]);

  const isInitialLoading =
    categoriesQuery.isPending && productsQuery.isPending && brandsQuery.isPending;
  const allCoreFailed = categoriesQuery.isError && productsQuery.isError && brandsQuery.isError;

  const refetchAll = useCallback(async () => {
    await Promise.allSettled([
      categoriesQuery.refetch(),
      productsQuery.refetch(),
      brandsQuery.refetch(),
      couponsQuery.refetch(),
      reviewsQuery.refetch(),
      blogsQuery.refetch(),
    ]);
  }, [blogsQuery, brandsQuery, categoriesQuery, couponsQuery, productsQuery, reviewsQuery]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await refetchAll();
    } finally {
      setIsRefreshing(false);
    }
  }, [refetchAll]);

  const handleRetryAll = useCallback(() => {
    void handleRefresh();
  }, [handleRefresh]);

  const handleToggleLanguage = useCallback(() => {
    void changeLanguage(language === 'en' ? 'ar' : 'en');
  }, [changeLanguage, language]);

  const handleNotificationPress = useCallback(() => {
    notify(t('home.notificationsToast'));
  }, [notify, t]);

  const handleLoginPress = useCallback(() => {
    router.push({ pathname: ROUTES.AUTH_LOGIN, params: { returnTo: ROUTES.HOME } });
  }, []);

  const handleSearchSubmit = useCallback(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length > 0) {
      router.push({ pathname: ROUTES.PRODUCTS, params: { search: trimmed } });
      return;
    }
    router.push(ROUTES.PRODUCTS);
  }, [searchQuery]);

  const handleSeeAllCategories = useCallback(() => {
    router.push(ROUTES.CATEGORIES);
  }, []);

  const handleCategoryPress = useCallback((category: CategoryDto) => {
    router.push({
      pathname: ROUTES.PRODUCTS,
      params: { category: category._id, categoryName: category.name },
    });
  }, []);

  const handleSeeAllProducts = useCallback(() => {
    router.push(ROUTES.PRODUCTS);
  }, []);

  const handleProductPress = useCallback((productId: string) => {
    router.push(getProductDetailRoute(productId) as Href);
  }, []);

  const handleQuickViewProduct = useCallback(
    (product: ProductListItemDto) => {
      openQuickView(product);
    },
    [openQuickView],
  );

  const handlePromoBannerPress = useCallback(() => {
    router.push(ROUTES.COUPONS as Href);
  }, []);

  const handleSpotlightBannerPress = useCallback(() => {
    if (spotlightCategory) {
      router.push({
        pathname: ROUTES.PRODUCTS,
        params: { category: spotlightCategory._id, categoryName: spotlightCategory.name },
      });
      return;
    }
    router.push(ROUTES.PRODUCTS);
  }, [spotlightCategory]);

  const handleToggleWishlist = useCallback(
    (product: ProductListItemDto) => {
      if (!isAuthenticated) {
        setPendingRedirect(ROUTES.HOME);
        router.push({ pathname: ROUTES.AUTH_LOGIN, params: { returnTo: ROUTES.HOME } });
        return;
      }

      const isCurrentlyWishlisted = wishlistIds.has(product._id);
      toggleWishlistMutation.mutate(
        {
          productId: product._id,
          isCurrentlyWishlisted,
          productSnapshot: {
            _id: product._id,
            title: product.title,
            imageCover: product.imageCover,
            price: product.price,
            priceAfterDiscount: product.priceAfterDiscount,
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
    [isAuthenticated, notify, setPendingRedirect, t, toggleWishlistMutation, wishlistIds],
  );

  const handleSeeAllCoupons = useCallback(() => {
    router.push(ROUTES.COUPONS as Href);
  }, []);

  const handleSeeAllBrands = useCallback(() => {
    router.push(ROUTES.BRANDS);
  }, []);

  const handleBrandPress = useCallback((brand: BrandDto) => {
    router.push({
      pathname: ROUTES.PRODUCTS,
      params: { brand: brand._id, brandName: brand.name },
    });
  }, []);

  const handleCopyCoupon = useCallback(
    (coupon: CouponDto) => {
      if (copyTimerRef.current !== null) {
        clearTimeout(copyTimerRef.current);
      }
      void Clipboard.setStringAsync(coupon.name).catch(() => undefined);
      setCopiedCouponId(coupon._id);
      notify(t('coupons.copiedToast', { code: coupon.name }), { tone: 'success' });
      copyTimerRef.current = setTimeout(() => {
        setCopiedCouponId(null);
        copyTimerRef.current = null;
      }, HOME_LIMITS.COPY_FEEDBACK_MS);
    },
    [notify, t],
  );

  const handleSeeAllBlogs = useCallback(() => {
    router.push(ROUTES.BLOGS as Href);
  }, []);

  const handleBlogPress = useCallback((blog: BlogDto) => {
    router.push(getBlogDetailRoute(blog.slug || blog._id) as Href);
  }, []);

  const handleReviewProductPress = useCallback((productId: string) => {
    const trimmed = productId.trim();
    if (!trimmed) {
      return;
    }
    router.push(getProductDetailRoute(trimmed) as Href);
  }, []);

  const getReviewerDisplayName = useCallback(
    (user: ReviewDto['user']) => {
      if (typeof user === 'string') {
        return t('home.verifiedCustomer');
      }
      return user?.name?.trim() || t('home.verifiedCustomer');
    },
    [t],
  );

  const formatDate = useCallback(
    (isoDate: string) => formatLocalizedDate(isoDate, language),
    [language],
  );

  return {
    greeting,
    searchQuery,
    setSearchQuery,
    copiedCouponId,
    isRefreshing,
    isInitialLoading,
    allCoreFailed,
    categories,
    categoriesPending: categoriesQuery.isPending,
    categoriesError: categoriesQuery.isError,
    categoriesErrorObj: categoriesQuery.error,
    products: featuredProducts,
    featuredProducts,
    bestSellerProducts,
    topRatedProducts,
    spotlightCategory,
    productsPending: productsQuery.isPending,
    productsError: productsQuery.isError,
    productsErrorObj: productsQuery.error,
    brands,
    brandRows,
    brandsPending: brandsQuery.isPending,
    brandsError: brandsQuery.isError,
    brandsErrorObj: brandsQuery.error,
    coupons,
    reviews,
    reviewsPending: reviewsQuery.isPending,
    reviewsError: reviewsQuery.isError,
    reviewsErrorObj: reviewsQuery.error,
    blogs,
    blogsPending: blogsQuery.isPending,
    blogsError: blogsQuery.isError,
    blogsErrorObj: blogsQuery.error,
    wishlistIds,
    formatDate,
    getReviewerDisplayName,
    isCouponExpiringSoon,
    handleRefresh,
    handleRetryAll,
    handleRetryCategories: () => void categoriesQuery.refetch(),
    handleRetryProducts: () => void productsQuery.refetch(),
    handleRetryBrands: () => void brandsQuery.refetch(),
    handleRetryReviews: () => void reviewsQuery.refetch(),
    handleRetryBlogs: () => void blogsQuery.refetch(),
    handleToggleLanguage,
    handleNotificationPress,
    handleLoginPress,
    handleSearchSubmit,
    handleSeeAllCategories,
    handleCategoryPress,
    handleSeeAllProducts,
    handleProductPress,
    handleQuickViewProduct,
    handlePromoBannerPress,
    handleSpotlightBannerPress,
    handleToggleWishlist,
    handleSeeAllBrands,
    handleBrandPress,
    handleSeeAllCoupons,
    handleCopyCoupon,
    handleReviewProductPress,
    handleSeeAllBlogs,
    handleBlogPress,
  };
}
