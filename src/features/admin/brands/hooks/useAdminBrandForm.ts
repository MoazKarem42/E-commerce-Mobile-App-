import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { type Control, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { type AdminImageValue, getSingleParam, mapAdminError } from '@/features/admin/shared';
import { useToast } from '@/hooks/useToast';
import { ROUTES } from '@/navigation/routes';

import { type AdminBrandFormValues, adminBrandSchema } from '../schemas';
import { useCreateAdminBrandMutation, useUpdateAdminBrandMutation } from './useAdminBrandMutations';
import { useAdminBrandQuery } from './useAdminBrandsQueries';

const BRAND_FIELD_NAMES = new Set<keyof AdminBrandFormValues>(['name']);

export interface UseAdminBrandFormResult {
  control: Control<AdminBrandFormValues>;
  isEditMode: boolean;
  isLoadingDetail: boolean;
  isDetailError: boolean;
  detailError: unknown;
  isSubmitting: boolean;
  serverError: string | null;
  imageValue: AdminImageValue | null;
  handlers: {
    clearServerError: () => void;
    onImageChange: (value: AdminImageValue | null) => void;
    onBack: () => void;
    onRetryDetail: () => void;
    onSubmit: () => void;
  };
}

export function useAdminBrandForm(): UseAdminBrandFormResult {
  const router = useRouter();
  const { t } = useTranslation();
  const { notify } = useToast();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const brandId = getSingleParam(params.id);
  const isEditMode = Boolean(brandId);

  const detailQuery = useAdminBrandQuery(brandId);
  const createMutation = useCreateAdminBrandMutation();
  const updateMutation = useUpdateAdminBrandMutation();

  const [serverError, setServerError] = useState<string | null>(null);
  const [imageValue, setImageValue] = useState<AdminImageValue | null>(null);
  const hydratedIdRef = useRef<string | null>(null);

  const { control, handleSubmit, reset, setError } = useForm<AdminBrandFormValues>({
    resolver: zodResolver(adminBrandSchema),
    defaultValues: {
      name: '',
    },
  });

  useEffect(() => {
    const brand = detailQuery.data;
    if (!isEditMode || !brand || hydratedIdRef.current === brand._id) {
      return;
    }

    reset({ name: brand.name });
    setImageValue(brand.image ? { uri: brand.image } : null);
    hydratedIdRef.current = brand._id;
  }, [detailQuery.data, isEditMode, reset]);

  const isLoadingDetail = isEditMode && detailQuery.isLoading && !detailQuery.data;
  const isDetailError = isEditMode && detailQuery.isError && !detailQuery.data;
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const clearServerError = useCallback(() => {
    setServerError((current) => (current ? null : current));
  }, []);

  const onImageChange = useCallback((value: AdminImageValue | null) => {
    setServerError((current) => (current ? null : current));
    setImageValue(value);
  }, []);

  const onBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.ADMIN_BRANDS);
  }, [router]);

  const onRetryDetail = useCallback(() => {
    void detailQuery.refetch();
  }, [detailQuery]);

  const submitValues = useCallback(
    async (values: AdminBrandFormValues) => {
      setServerError(null);
      // Only attach file when the admin picked a new image locally.
      const pickedFile = imageValue?.file ?? null;

      try {
        if (isEditMode && brandId) {
          await updateMutation.mutateAsync({
            id: brandId,
            input: {
              name: values.name,
              image: pickedFile,
            },
          });
          notify(t('admin.brands.toasts.updated'), { tone: 'success' });
        } else {
          await createMutation.mutateAsync({
            name: values.name,
            image: pickedFile,
          });
          notify(t('admin.brands.toasts.created'), { tone: 'success' });
        }
        onBack();
      } catch (error) {
        const mapped = mapAdminError(error, t);
        let appliedFieldError = false;

        for (const [field, message] of Object.entries(mapped.fieldErrors)) {
          if (BRAND_FIELD_NAMES.has(field as keyof AdminBrandFormValues)) {
            setError(field as keyof AdminBrandFormValues, { type: 'server', message });
            appliedFieldError = true;
          }
        }

        if (!appliedFieldError) {
          setServerError(mapped.message);
        }
        notify(mapped.message, { tone: 'error' });
      }
    },
    [
      brandId,
      createMutation,
      imageValue?.file,
      isEditMode,
      notify,
      onBack,
      setError,
      t,
      updateMutation,
    ],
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
    imageValue,
    handlers: {
      clearServerError,
      onImageChange,
      onBack,
      onRetryDetail,
      onSubmit,
    },
  };
}
