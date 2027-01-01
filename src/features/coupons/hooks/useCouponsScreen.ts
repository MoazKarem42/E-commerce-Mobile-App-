import { useQueryClient } from '@tanstack/react-query';
import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { type ComponentRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ScrollView } from 'react-native';

import { DEFAULT_PAGE_NUMBER } from '@/constants/pagination';
import { useToast } from '@/hooks/useToast';
import { ROUTES } from '@/navigation/routes';
import { useAuthSession } from '@/navigation/useAuthSession';
import { queryKeys } from '@/services/query/query-keys';
import { formatTimestamp } from '@/utils/format';

import { COUPON_COPY_FEEDBACK_MS, COUPONS_DEFAULT_LIMIT, isCouponExpiringSoon } from '../constants';
import { mapCouponError } from '../services';
import type { CouponDto } from '../types';
import { useApplyCouponMutation } from './useCouponsMutations';
import { useActiveCouponsPageQuery } from './useCouponsQueries';

interface CachedCartCouponShape {
  coupon?: string | null;
  couponId?: string | null;
}

function formatValidUntil(expire: string, language: string): string {
  const parsed = new Date(expire);
  if (Number.isNaN(parsed.getTime())) {
    return '—';
  }
  const locale = language.startsWith('ar') ? 'ar-EG-u-nu-latn' : 'en-US';
  try {
    return new Intl.DateTimeFormat(locale, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(parsed);
  } catch {
    return formatTimestamp(parsed, 'MMM d, yyyy');
  }
}

export function useCouponsScreen() {
  const { t, i18n } = useTranslation();
  const { notify } = useToast();
  const { isAuthenticated, setPendingRedirect } = useAuthSession();
  const queryClient = useQueryClient();

  const [page, setPage] = useState(DEFAULT_PAGE_NUMBER);
  const [copiedCouponId, setCopiedCouponId] = useState<string | null>(null);
  const [applyingCouponId, setApplyingCouponId] = useState<string | null>(null);
  const [localAppliedCouponId, setLocalAppliedCouponId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const couponsQuery = useActiveCouponsPageQuery({ page, limit: COUPONS_DEFAULT_LIMIT });
  const applyMutation = useApplyCouponMutation();

  const scrollViewRef = useRef<ComponentRef<typeof ScrollView> | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  // Avoid importing the cart feature to keep coupons as a strict leaf dependency.
  const cachedCart = queryClient.getQueryData<CachedCartCouponShape>(queryKeys.cart.all);
  const appliedCouponId =
    localAppliedCouponId ?? cachedCart?.couponId ?? cachedCart?.coupon ?? null;

  const coupons = useMemo(() => couponsQuery.data?.items ?? [], [couponsQuery.data?.items]);
  const hasNextPage = couponsQuery.data?.hasNextPage ?? false;
  const hasPreviousPage = page > DEFAULT_PAGE_NUMBER;
  const isFetchingPage = couponsQuery.isPlaceholderData && couponsQuery.isFetching;
  const isInitialLoading = couponsQuery.isLoading && !couponsQuery.data;
  const isError = couponsQuery.isError && !couponsQuery.data;

  const errorMessage = useMemo(() => {
    if (!couponsQuery.error) {
      return '';
    }
    return mapCouponError(couponsQuery.error, t).message;
  }, [couponsQuery.error, t]);

  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.HOME);
  }, []);

  const handlePageChange = useCallback((nextPage: number) => {
    setPage(nextPage);
    scrollViewRef.current?.scrollTo({ y: 0, animated: true });
  }, []);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      if (page !== DEFAULT_PAGE_NUMBER) {
        setPage(DEFAULT_PAGE_NUMBER);
        scrollViewRef.current?.scrollTo({ y: 0, animated: true });
        await queryClient.invalidateQueries({ queryKey: queryKeys.coupons.lists() });
      } else {
        await couponsQuery.refetch();
      }
    } finally {
      setIsRefreshing(false);
    }
  }, [couponsQuery, page, queryClient]);

  const handleRetry = useCallback(() => {
    void couponsQuery.refetch();
  }, [couponsQuery]);

  const handleCopyCoupon = useCallback(
    async (coupon: CouponDto) => {
      try {
        await Clipboard.setStringAsync(coupon.name);
      } catch {
        // Still show feedback only if clipboard write succeeded on supported platforms.
        notify(t('coupons.applyError'), { tone: 'error' });
        return;
      }

      if (copyTimerRef.current !== null) {
        clearTimeout(copyTimerRef.current);
      }
      setCopiedCouponId(coupon._id);
      notify(t('coupons.copiedToast', { code: coupon.name }), { tone: 'success' });
      copyTimerRef.current = setTimeout(() => {
        setCopiedCouponId(null);
        copyTimerRef.current = null;
      }, COUPON_COPY_FEEDBACK_MS);
    },
    [notify, t],
  );

  const handleApplyCoupon = useCallback(
    (coupon: CouponDto) => {
      if (!isAuthenticated) {
        setPendingRedirect(ROUTES.COUPONS);
        router.push({ pathname: ROUTES.AUTH_LOGIN, params: { returnTo: ROUTES.COUPONS } });
        return;
      }

      if (applyingCouponId !== null || appliedCouponId === coupon._id) {
        return;
      }

      setApplyingCouponId(coupon._id);
      applyMutation.mutate(
        { couponName: coupon.name },
        {
          onSuccess: () => {
            setLocalAppliedCouponId(coupon._id);
            notify(t('coupons.appliedToast', { code: coupon.name }), { tone: 'success' });
          },
          onError: (err) => {
            notify(mapCouponError(err, t).message, { tone: 'error' });
          },
          onSettled: () => {
            setApplyingCouponId(null);
          },
        },
      );
    },
    [
      appliedCouponId,
      applyMutation,
      applyingCouponId,
      isAuthenticated,
      notify,
      setPendingRedirect,
      t,
    ],
  );

  const getValidUntilLabel = useCallback(
    (expire: string) => formatValidUntil(expire, i18n.language),
    [i18n.language],
  );

  return {
    coupons,
    scrollViewRef,
    page,
    pageSize: COUPONS_DEFAULT_LIMIT,
    hasNextPage,
    hasPreviousPage,
    isFetchingPage,
    appliedCouponId,
    copiedCouponId,
    applyingCouponId,
    isAuthenticated,
    isInitialLoading,
    isRefreshing,
    isError,
    errorMessage,
    isCouponExpiringSoon,
    getValidUntilLabel,
    handlers: {
      handleBack,
      handlePageChange,
      handleRefresh,
      handleRetry,
      handleCopyCoupon,
      handleApplyCoupon,
    },
  };
}
