import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { type Control, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { getSingleParam, mapAdminError } from '@/features/admin/shared';
import { useToast } from '@/hooks/useToast';
import { ROUTES } from '@/navigation/routes';
import { queryKeys } from '@/services/query/query-keys';

import { type AdminFaqFormValues, adminFaqSchema } from '../schemas';
import type { FaqDto } from '../types';
import { useCreateAdminFaqMutation, useUpdateAdminFaqMutation } from './useAdminFaqsMutations';
import { useAdminFaqsQuery } from './useAdminFaqsQueries';

const FAQ_FIELD_NAMES = new Set<keyof AdminFaqFormValues>(['question', 'answer', 'order']);

export interface UseAdminFaqFormResult {
  control: Control<AdminFaqFormValues>;
  isEditMode: boolean;
  isLoadingDetail: boolean;
  isDetailError: boolean;
  isNotFound: boolean;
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

export function useAdminFaqForm(): UseAdminFaqFormResult {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { notify } = useToast();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const faqId = getSingleParam(params.id);
  const isEditMode = Boolean(faqId);

  const cachedList = queryClient.getQueryData<FaqDto[]>(queryKeys.content.faqs());
  const cachedFaq = useMemo(
    () => (faqId ? cachedList?.find((item) => item._id === faqId) : undefined),
    [cachedList, faqId],
  );

  // No GET /faqs/:id endpoint exists, so fall back to the list query on cold deep links.
  const listQuery = useAdminFaqsQuery({ enabled: isEditMode && !cachedFaq });
  const createMutation = useCreateAdminFaqMutation();
  const updateMutation = useUpdateAdminFaqMutation();

  const resolvedFaq = useMemo(
    () => cachedFaq ?? (faqId ? listQuery.data?.find((item) => item._id === faqId) : undefined),
    [cachedFaq, faqId, listQuery.data],
  );

  const [serverError, setServerError] = useState<string | null>(null);
  const hydratedIdRef = useRef<string | null>(null);

  const { control, handleSubmit, reset, setError } = useForm<AdminFaqFormValues>({
    resolver: zodResolver(adminFaqSchema),
    defaultValues: {
      question: cachedFaq?.question ?? '',
      answer: cachedFaq?.answer ?? '',
      order: cachedFaq ? String(cachedFaq.order) : '0',
    },
  });

  useEffect(() => {
    if (!isEditMode || !resolvedFaq || hydratedIdRef.current === resolvedFaq._id) {
      return;
    }
    reset({
      question: resolvedFaq.question,
      answer: resolvedFaq.answer,
      order: String(resolvedFaq.order),
    });
    hydratedIdRef.current = resolvedFaq._id;
  }, [isEditMode, reset, resolvedFaq]);

  const isLoadingDetail = isEditMode && !resolvedFaq && listQuery.isLoading;
  const isDetailError = isEditMode && !resolvedFaq && listQuery.isError;
  const isNotFound = isEditMode && !resolvedFaq && !listQuery.isLoading && !listQuery.isError;
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const clearServerError = useCallback(() => {
    setServerError((current) => (current ? null : current));
  }, []);

  const onBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.ADMIN_CONTENT_FAQS);
  }, [router]);

  const onRetryDetail = useCallback(() => {
    void listQuery.refetch();
  }, [listQuery]);

  const submitValues = useCallback(
    async (values: AdminFaqFormValues) => {
      setServerError(null);
      const parsedOrder = values.order.trim() === '' ? 0 : Number.parseInt(values.order.trim(), 10);

      try {
        if (isEditMode && faqId) {
          await updateMutation.mutateAsync({
            id: faqId,
            input: {
              question: values.question,
              answer: values.answer,
              order: parsedOrder,
            },
          });
          notify(t('admin.content.faqs.toasts.updated'), { tone: 'success' });
        } else {
          await createMutation.mutateAsync({
            question: values.question,
            answer: values.answer,
            order: parsedOrder,
          });
          notify(t('admin.content.faqs.toasts.created'), { tone: 'success' });
        }
        onBack();
      } catch (error) {
        const mapped = mapAdminError(error, t);
        let appliedFieldError = false;

        for (const [field, message] of Object.entries(mapped.fieldErrors)) {
          if (FAQ_FIELD_NAMES.has(field as keyof AdminFaqFormValues)) {
            setError(field as keyof AdminFaqFormValues, { type: 'server', message });
            appliedFieldError = true;
          }
        }

        if (!appliedFieldError) {
          setServerError(mapped.message);
        }
        notify(mapped.message, { tone: 'error' });
      }
    },
    [createMutation, faqId, isEditMode, notify, onBack, setError, t, updateMutation],
  );

  const onSubmit = useCallback(() => {
    void handleSubmit(submitValues)();
  }, [handleSubmit, submitValues]);

  return {
    control,
    isEditMode,
    isLoadingDetail,
    isDetailError,
    isNotFound,
    detailError: listQuery.error,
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
