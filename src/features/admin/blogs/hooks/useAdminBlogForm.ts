import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { type Control, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { type AdminImageValue, getSingleParam, mapAdminError } from '@/features/admin/shared';
import { useToast } from '@/hooks/useToast';
import { ROUTES } from '@/navigation/routes';

import { type AdminBlogFormValues, adminBlogSchema } from '../schemas';
import { useCreateAdminBlogMutation, useUpdateAdminBlogMutation } from './useAdminBlogMutations';
import { useAdminBlogQuery } from './useAdminBlogsQueries';

const BLOG_FIELD_NAMES = new Set<keyof AdminBlogFormValues>(['title', 'category', 'description']);

export interface UseAdminBlogFormResult {
  control: Control<AdminBlogFormValues>;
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

export function useAdminBlogForm(): UseAdminBlogFormResult {
  const router = useRouter();
  const { t } = useTranslation();
  const { notify } = useToast();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const blogId = getSingleParam(params.id);
  const isEditMode = Boolean(blogId);

  const detailQuery = useAdminBlogQuery(blogId);
  const createMutation = useCreateAdminBlogMutation();
  const updateMutation = useUpdateAdminBlogMutation();

  const [serverError, setServerError] = useState<string | null>(null);
  const [imageValue, setImageValue] = useState<AdminImageValue | null>(null);
  const hydratedIdRef = useRef<string | null>(null);

  const { control, handleSubmit, reset, setError } = useForm<AdminBlogFormValues>({
    resolver: zodResolver(adminBlogSchema),
    defaultValues: {
      title: '',
      category: '',
      description: '',
    },
  });

  useEffect(() => {
    const blog = detailQuery.data;
    if (!isEditMode || !blog || hydratedIdRef.current === blog._id) {
      return;
    }

    reset({
      title: blog.title,
      category: blog.category ?? '',
      description: blog.description,
    });
    setImageValue(blog.image ? { uri: blog.image } : null);
    hydratedIdRef.current = blog._id;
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
    router.replace(ROUTES.ADMIN_BLOGS);
  }, [router]);

  const onRetryDetail = useCallback(() => {
    void detailQuery.refetch();
  }, [detailQuery]);

  const submitValues = useCallback(
    async (values: AdminBlogFormValues) => {
      setServerError(null);
      const pickedFile = imageValue?.file ?? null;
      const trimmedCategory = values.category.trim();

      try {
        if (isEditMode && blogId) {
          await updateMutation.mutateAsync({
            id: blogId,
            input: {
              title: values.title,
              description: values.description,
              category: trimmedCategory || undefined,
              image: pickedFile,
            },
          });
          notify(t('admin.blogs.toasts.updated'), { tone: 'success' });
        } else {
          await createMutation.mutateAsync({
            title: values.title,
            description: values.description,
            category: trimmedCategory || undefined,
            image: pickedFile,
          });
          notify(t('admin.blogs.toasts.created'), { tone: 'success' });
        }
        onBack();
      } catch (error) {
        const mapped = mapAdminError(error, t);

        if (mapped.isConflict) {
          const duplicateMessage = t('admin.blogs.errors.duplicateTitle');
          setError('title', { type: 'server', message: duplicateMessage });
          notify(duplicateMessage, { tone: 'error' });
          return;
        }

        let appliedFieldError = false;
        for (const [field, message] of Object.entries(mapped.fieldErrors)) {
          if (BLOG_FIELD_NAMES.has(field as keyof AdminBlogFormValues)) {
            setError(field as keyof AdminBlogFormValues, { type: 'server', message });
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
      blogId,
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
