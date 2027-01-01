import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { type Control, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import {
  type AdminImageValue,
  type AdminSelectOption,
  getSingleParam,
  mapAdminError,
} from '@/features/admin/shared';
import { useToast } from '@/hooks/useToast';
import { ROUTES } from '@/navigation/routes';

import {
  adminCategoryEditorSchema,
  type AdminCategoryEditorValues,
  adminSubCategorySchema,
} from '../schemas';
import { type AdminCategoryTab, resolveSubCategoryParentId } from '../types';
import {
  useAdminCategoryDetailQuery,
  useAdminCategoryOptionsQuery,
  useAdminSubCategoryDetailQuery,
} from './useAdminCategoriesQueries';
import {
  useCreateCategoryMutation,
  useCreateSubCategoryMutation,
  useUpdateCategoryMutation,
  useUpdateSubCategoryMutation,
} from './useAdminCategoryMutations';

const FORM_FIELD_NAMES = new Set<keyof AdminCategoryEditorValues>(['name', 'category']);

export interface UseAdminCategoryFormResult {
  entityType: AdminCategoryTab;
  isEditMode: boolean;
  control: Control<AdminCategoryEditorValues>;
  imageValue: AdminImageValue | null;
  categoryOptions: AdminSelectOption[];
  isLoadingOptions: boolean;
  isLoadingDetail: boolean;
  isDetailError: boolean;
  detailError: unknown;
  isSubmitting: boolean;
  serverError: string | null;
  handlers: {
    onImageChange: (value: AdminImageValue | null) => void;
    onClearServerError: () => void;
    onSubmit: () => void;
    onCancel: () => void;
    onRetryDetail: () => void;
  };
}

export function useAdminCategoryForm(): UseAdminCategoryFormResult {
  const router = useRouter();
  const { t } = useTranslation();
  const { notify } = useToast();
  const params = useLocalSearchParams<{
    id?: string | string[];
    type?: string | string[];
    categoryId?: string | string[];
  }>();

  const id = getSingleParam(params.id);
  const rawType = getSingleParam(params.type);
  const initialCategoryId = getSingleParam(params.categoryId) ?? '';
  const entityType: AdminCategoryTab = rawType === 'subcategory' ? 'subcategory' : 'category';
  const isSubCategory = entityType === 'subcategory';
  const isEditMode = Boolean(id);

  const hydratedKeyRef = useRef<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<AdminImageValue | null>(null);
  const [hasEditedImage, setHasEditedImage] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const categoryDetailQuery = useAdminCategoryDetailQuery(id, {
    enabled: isEditMode && !isSubCategory,
  });
  const subCategoryDetailQuery = useAdminSubCategoryDetailQuery(id, {
    enabled: isEditMode && isSubCategory,
  });
  const categoryOptionsQuery = useAdminCategoryOptionsQuery({
    enabled: isSubCategory,
  });

  const createCategoryMutation = useCreateCategoryMutation();
  const updateCategoryMutation = useUpdateCategoryMutation();
  const createSubCategoryMutation = useCreateSubCategoryMutation();
  const updateSubCategoryMutation = useUpdateSubCategoryMutation();

  const resolverSchema = isSubCategory ? adminSubCategorySchema : adminCategoryEditorSchema;

  const { control, handleSubmit, reset, setError } = useForm<AdminCategoryEditorValues>({
    resolver: zodResolver(resolverSchema),
    defaultValues: {
      name: '',
      category: isSubCategory ? initialCategoryId : '',
    },
  });

  useEffect(() => {
    if (!isEditMode || !id || isSubCategory || !categoryDetailQuery.data) {
      return;
    }
    const hydrationKey = `${entityType}:${id}`;
    if (hydratedKeyRef.current === hydrationKey) {
      return;
    }
    hydratedKeyRef.current = hydrationKey;
    reset({ name: categoryDetailQuery.data.name, category: '' });
  }, [categoryDetailQuery.data, entityType, id, isEditMode, isSubCategory, reset]);

  const imageValue = useMemo<AdminImageValue | null>(() => {
    if (hasEditedImage) {
      return selectedImage;
    }
    const existingUri = !isSubCategory && isEditMode ? categoryDetailQuery.data?.image : undefined;
    return existingUri ? { uri: existingUri } : null;
  }, [categoryDetailQuery.data?.image, hasEditedImage, isEditMode, isSubCategory, selectedImage]);

  useEffect(() => {
    if (!isEditMode || !id || !isSubCategory || !subCategoryDetailQuery.data) {
      return;
    }
    const hydrationKey = `${entityType}:${id}`;
    if (hydratedKeyRef.current === hydrationKey) {
      return;
    }
    hydratedKeyRef.current = hydrationKey;
    const detail = subCategoryDetailQuery.data;
    reset({
      name: detail.name,
      category: resolveSubCategoryParentId(detail.category),
    });
  }, [entityType, id, isEditMode, isSubCategory, reset, subCategoryDetailQuery.data]);

  const categoryOptions = useMemo<AdminSelectOption[]>(() => {
    const items = categoryOptionsQuery.data?.items ?? [];
    const options: AdminSelectOption[] = items.map((item) => ({
      value: item._id,
      label: item.name,
      subtitle: item.slug,
    }));

    const detailCategory = subCategoryDetailQuery.data?.category;
    if (detailCategory && typeof detailCategory !== 'string') {
      const exists = options.some((option) => option.value === detailCategory._id);
      if (!exists) {
        options.unshift({
          value: detailCategory._id,
          label: detailCategory.name,
          subtitle: detailCategory.slug,
        });
      }
    }

    return options;
  }, [categoryOptionsQuery.data?.items, subCategoryDetailQuery.data?.category]);

  const activeDetailQuery = isSubCategory ? subCategoryDetailQuery : categoryDetailQuery;
  const isLoadingDetail = isEditMode && activeDetailQuery.isPending;
  const isDetailError = isEditMode && activeDetailQuery.isError && !activeDetailQuery.data;
  const isSubmitting =
    createCategoryMutation.isPending ||
    updateCategoryMutation.isPending ||
    createSubCategoryMutation.isPending ||
    updateSubCategoryMutation.isPending;

  const navigateBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.ADMIN_CATEGORIES);
  }, [router]);

  const onClearServerError = useCallback(() => {
    setServerError(null);
  }, []);

  const onImageChange = useCallback((value: AdminImageValue | null) => {
    setHasEditedImage(true);
    setSelectedImage(value);
    setServerError(null);
  }, []);

  const onRetryDetail = useCallback(() => {
    void activeDetailQuery.refetch();
  }, [activeDetailQuery]);

  const onSubmitValid = useCallback(
    async (values: AdminCategoryEditorValues) => {
      setServerError(null);

      try {
        if (isSubCategory) {
          if (isEditMode && id) {
            await updateSubCategoryMutation.mutateAsync({
              id,
              payload: { name: values.name, category: values.category },
            });
            notify(t('admin.categories.toasts.subCategoryUpdated'), { tone: 'success' });
          } else {
            await createSubCategoryMutation.mutateAsync({
              name: values.name,
              category: values.category,
            });
            notify(t('admin.categories.toasts.subCategoryCreated'), { tone: 'success' });
          }
        } else if (isEditMode && id) {
          await updateCategoryMutation.mutateAsync({
            id,
            payload: {
              name: values.name,
              image: imageValue?.file,
            },
          });
          notify(t('admin.categories.toasts.categoryUpdated'), { tone: 'success' });
        } else {
          await createCategoryMutation.mutateAsync({
            name: values.name,
            image: imageValue?.file,
          });
          notify(t('admin.categories.toasts.categoryCreated'), { tone: 'success' });
        }

        navigateBack();
      } catch (submitError) {
        const mapped = mapAdminError(submitError, t);
        let appliedFieldError = false;

        for (const [field, message] of Object.entries(mapped.fieldErrors)) {
          if (FORM_FIELD_NAMES.has(field as keyof AdminCategoryEditorValues)) {
            setError(field as keyof AdminCategoryEditorValues, { type: 'server', message });
            appliedFieldError = true;
          }
        }

        if (!appliedFieldError || mapped.isConflict || mapped.isPayloadTooLarge) {
          setServerError(mapped.message);
        }
        notify(mapped.message, { tone: 'error' });
      }
    },
    [
      createCategoryMutation,
      createSubCategoryMutation,
      id,
      imageValue,
      isEditMode,
      isSubCategory,
      navigateBack,
      notify,
      setError,
      t,
      updateCategoryMutation,
      updateSubCategoryMutation,
    ],
  );

  const onSubmit = useCallback(() => {
    void handleSubmit(onSubmitValid)();
  }, [handleSubmit, onSubmitValid]);

  return {
    entityType,
    isEditMode,
    control,
    imageValue,
    categoryOptions,
    isLoadingOptions: categoryOptionsQuery.isPending && isSubCategory,
    isLoadingDetail,
    isDetailError,
    detailError: activeDetailQuery.error,
    isSubmitting,
    serverError,
    handlers: {
      onImageChange,
      onClearServerError,
      onSubmit,
      onCancel: navigateBack,
      onRetryDetail,
    },
  };
}
