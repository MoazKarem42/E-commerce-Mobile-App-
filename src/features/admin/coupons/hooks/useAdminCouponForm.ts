import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { type Control, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { getSingleParam, mapAdminError } from '@/features/admin/shared';
import { useToast } from '@/hooks/useToast';
import { ROUTES } from '@/navigation/routes';

import { toExpireDateInput, toExpireIsoPayload } from '../constants';
import { type AdminCouponFormValues, createAdminCouponSchema } from '../schemas';
import {
  useCreateAdminCouponMutation,
  useUpdateAdminCouponMutation,
} from './useAdminCouponsMutations';
import { useAdminCouponQuery } from './useAdminCouponsQueries';

const COUPON_FIELD_NAMES = new Set<keyof AdminCouponFormValues>(['name', 'discount', 'expire']);

export interface UseAdminCouponFormResult {
  control: Control<AdminCouponFormValues>;
  isEditMode: boolean;
  isLoadingDetail: boolean;
  isDetailError: boolean;
  detailError: unknown;
  isSubmitting: boolean;
  serverError: string | null;
  handlers: {
    clearServerError: () => void;
    onBack: () => void;
    onRetryDetail: () => void;
    onSubmit: () => void;
  };
}

export function useAdminCouponForm(): UseAdminCouponFormResult {
  const router = useRouter();
  const { t } = useTranslation();
  const { notify } = useToast();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const couponId = getSingleParam(params.id);
  const isEditMode = Boolean(couponId);

  const detailQuery = useAdminCouponQuery(couponId);
  const createMutation = useCreateAdminCouponMutation();
  const updateMutation = useUpdateAdminCouponMutation();

  const [serverError, setServerError] = useState<string | null>(null);
  const hydratedIdRef = useRef<string | null>(null);
  const originalExpireDateRef = useRef<string | null>(null);
  const originalExpireDate =
    isEditMode && detailQuery.data ? toExpireDateInput(detailQuery.data.expire) || null : null;

  const schema = useMemo(() => createAdminCouponSchema(originalExpireDate), [originalExpireDate]);

  const { control, handleSubmit, reset, setError } = useForm<AdminCouponFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      discount: '',
      expire: '',
    },
  });

  useEffect(() => {
    const coupon = detailQuery.data;
    if (!isEditMode || !coupon || hydratedIdRef.current === coupon._id) {
      return;
    }

    const expireDate = toExpireDateInput(coupon.expire);
    originalExpireDateRef.current = expireDate || null;
    reset({
      name: coupon.name.toUpperCase(),
      discount: String(coupon.discount),
      expire: expireDate,
    });
    hydratedIdRef.current = coupon._id;
  }, [detailQuery.data, isEditMode, reset]);

  const isLoadingDetail = isEditMode && detailQuery.isLoading && !detailQuery.data;
  const isDetailError = isEditMode && detailQuery.isError && !detailQuery.data;
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const clearServerError = useCallback(() => {
    setServerError((current) => (current ? null : current));
  }, []);

  const onBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.ADMIN_COUPONS);
  }, [router]);

  const onRetryDetail = useCallback(() => {
    void detailQuery.refetch();
  }, [detailQuery]);

  const submitValues = useCallback(
    async (values: AdminCouponFormValues) => {
      setServerError(null);
      const normalizedName = values.name.trim().toUpperCase();
      const parsedDiscount = Number(values.discount.trim());
      const trimmedExpire = values.expire.trim();

      try {
        if (isEditMode && couponId) {
          const expireChanged =
            originalExpireDateRef.current === null ||
            trimmedExpire !== originalExpireDateRef.current;

          await updateMutation.mutateAsync({
            id: couponId,
            input: {
              name: normalizedName,
              discount: parsedDiscount,
              // Omit unchanged expire so editing an already-expired coupon succeeds.
              ...(expireChanged ? { expire: toExpireIsoPayload(trimmedExpire) } : {}),
            },
          });
          notify(t('admin.coupons.toasts.updatedSuccess'), { tone: 'success' });
        } else {
          await createMutation.mutateAsync({
            name: normalizedName,
            discount: parsedDiscount,
            expire: toExpireIsoPayload(trimmedExpire),
          });
          notify(t('admin.coupons.toasts.createdSuccess'), { tone: 'success' });
        }
        onBack();
      } catch (error) {
        const mapped = mapAdminError(error, t);
        let appliedFieldError = false;

        for (const [field, message] of Object.entries(mapped.fieldErrors)) {
          if (COUPON_FIELD_NAMES.has(field as keyof AdminCouponFormValues)) {
            setError(field as keyof AdminCouponFormValues, { type: 'server', message });
            appliedFieldError = true;
          }
        }

        if (!appliedFieldError) {
          setServerError(mapped.message);
        }
        notify(mapped.message, { tone: 'error' });
      }
    },
    [couponId, createMutation, isEditMode, notify, onBack, setError, t, updateMutation],
  );

  const onSubmit = useCallback(() => {
    void handleSubmit(submitValues)();
  }, [handleSubmit, submitValues]);

  return {
    control,
    isEditMode,
    isLoadingDetail,
    isDetailError,
    detailError: detailQuery.error,
    isSubmitting,
    serverError,
    handlers: {
      clearServerError,
      onBack,
      onRetryDetail,
      onSubmit,
    },
  };
}
