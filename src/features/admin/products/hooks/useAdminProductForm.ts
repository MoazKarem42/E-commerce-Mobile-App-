import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  type ComponentRef,
  type RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { type Control, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { TextInput } from 'react-native';

import {
  type AdminImageValue,
  type AdminSelectOption,
  getSingleParam,
  mapAdminError,
} from '@/features/admin/shared';
import { getRefId } from '@/features/products';
import { useToast } from '@/hooks/useToast';
import { ROUTES } from '@/navigation/routes';

import { ADMIN_PRODUCT_FORM_FIELDS } from '../constants';
import { adminProductFormSchema, type AdminProductFormValues } from '../schemas';
import {
  useCreateAdminProductMutation,
  useUpdateAdminProductMutation,
} from './useAdminProductMutations';
import {
  useAdminBrandLookupQuery,
  useAdminCategoryLookupQuery,
  useAdminProductDetailQuery,
  useAdminSubCategoryLookupQuery,
} from './useAdminProductsQueries';

const EMPTY_FORM_VALUES: AdminProductFormValues = {
  title: '',
  description: '',
  price: '',
  priceAfterDiscount: '',
  quantity: '',
  category: '',
  subCategory: '',
  brand: '',
  availableColors: [],
};

export interface UseAdminProductFormResult {
  isEdit: boolean;
  control: Control<AdminProductFormValues>;
  isLoadingDetail: boolean;
  isDetailError: boolean;
  detailErrorMessage: string | undefined;
  isSubmitting: boolean;
  serverError: string | null;
  coverImage: AdminImageValue | null;
  galleryImages: AdminImageValue[];
  selectedCategoryId: string;
  selectedColors: string[];
  categoryOptions: AdminSelectOption[];
  subCategoryOptions: AdminSelectOption[];
  brandOptions: AdminSelectOption[];
  isCategoriesLoading: boolean;
  isSubCategoriesLoading: boolean;
  isBrandsLoading: boolean;
  hasNoSubCategoriesForCategory: boolean;
  refs: {
    descriptionRef: RefObject<ComponentRef<typeof TextInput> | null>;
    priceRef: RefObject<ComponentRef<typeof TextInput> | null>;
    discountRef: RefObject<ComponentRef<typeof TextInput> | null>;
    quantityRef: RefObject<ComponentRef<typeof TextInput> | null>;
  };
  handlers: {
    onBack: () => void;
    onRetryDetail: () => void;
    onChangeCoverImage: (value: AdminImageValue | null) => void;
    onChangeGalleryImages: (values: AdminImageValue[]) => void;
    onSelectCategory: (categoryId: string) => void;
    onSelectSubCategory: (subCategoryId: string) => void;
    onSelectBrand: (brandId: string) => void;
    onAddColor: (color: string) => void;
    onRemoveColor: (color: string) => void;
    onTogglePresetColor: (color: string) => void;
    clearServerError: () => void;
    submitForm: () => void;
  };
}

export function useAdminProductForm(): UseAdminProductFormResult {
  const router = useRouter();
  const { t } = useTranslation();
  const { notify } = useToast();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const productId = getSingleParam(params.id);
  const isEdit = Boolean(productId);

  const descriptionRef = useRef<ComponentRef<typeof TextInput>>(null);
  const priceRef = useRef<ComponentRef<typeof TextInput>>(null);
  const discountRef = useRef<ComponentRef<typeof TextInput>>(null);
  const quantityRef = useRef<ComponentRef<typeof TextInput>>(null);
  const hydratedProductIdRef = useRef<string | null>(null);

  const [serverError, setServerError] = useState<string | null>(null);
  const [coverImage, setCoverImage] = useState<AdminImageValue | null>(null);
  const [galleryImages, setGalleryImages] = useState<AdminImageValue[]>([]);

  const { control, handleSubmit, reset, setError, setValue, getValues } =
    useForm<AdminProductFormValues>({
      resolver: zodResolver(adminProductFormSchema),
      defaultValues: EMPTY_FORM_VALUES,
    });

  const selectedCategoryId = useWatch({ control, name: 'category' }) ?? '';
  const selectedColors = useWatch({ control, name: 'availableColors' }) ?? [];

  const detailQuery = useAdminProductDetailQuery(productId);
  const categoriesQuery = useAdminCategoryLookupQuery();
  const subCategoriesQuery = useAdminSubCategoryLookupQuery(selectedCategoryId || undefined);
  const brandsQuery = useAdminBrandLookupQuery();

  const createMutation = useCreateAdminProductMutation();
  const updateMutation = useUpdateAdminProductMutation();
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  useEffect(() => {
    if (!isEdit || !detailQuery.data) {
      return;
    }

    const product = detailQuery.data;
    if (hydratedProductIdRef.current === product._id) {
      return;
    }

    hydratedProductIdRef.current = product._id;

    reset({
      title: product.title ?? '',
      description: product.description ?? '',
      price: Number.isFinite(product.price) ? String(product.price) : '',
      priceAfterDiscount:
        product.priceAfterDiscount !== undefined && Number.isFinite(product.priceAfterDiscount)
          ? String(product.priceAfterDiscount)
          : '',
      quantity: Number.isFinite(product.quantity) ? String(product.quantity) : '',
      category: getRefId(product.category) ?? '',
      subCategory: getRefId(product.subCategory) ?? '',
      brand: getRefId(product.brand) ?? '',
      availableColors: product.availableColors ?? [],
    });

    setCoverImage(product.imageCover ? { uri: product.imageCover } : null);
    setGalleryImages((product.images ?? []).map((uri) => ({ uri })));
  }, [detailQuery.data, isEdit, reset]);

  useEffect(() => {
    if (!selectedCategoryId || !subCategoriesQuery.isSuccess) {
      return;
    }

    const currentSubCategoryId = getValues('subCategory');
    if (!currentSubCategoryId) {
      return;
    }

    const matchesCategory = subCategoriesQuery.data.items.some(
      (item) => item._id === currentSubCategoryId,
    );
    if (!matchesCategory) {
      setValue('subCategory', '', { shouldDirty: true, shouldValidate: false });
    }
  }, [
    getValues,
    selectedCategoryId,
    setValue,
    subCategoriesQuery.data,
    subCategoriesQuery.isSuccess,
  ]);

  const categoryOptions = useMemo<AdminSelectOption[]>(
    () =>
      (categoriesQuery.data?.items ?? []).map((item) => ({ value: item._id, label: item.name })),
    [categoriesQuery.data?.items],
  );

  const subCategoryOptions = useMemo<AdminSelectOption[]>(
    () =>
      (subCategoriesQuery.data?.items ?? []).map((item) => ({ value: item._id, label: item.name })),
    [subCategoriesQuery.data?.items],
  );

  const brandOptions = useMemo<AdminSelectOption[]>(
    () => (brandsQuery.data?.items ?? []).map((item) => ({ value: item._id, label: item.name })),
    [brandsQuery.data?.items],
  );

  const hasNoSubCategoriesForCategory =
    Boolean(selectedCategoryId) &&
    subCategoriesQuery.isSuccess &&
    subCategoriesQuery.data.items.length === 0;

  const isLoadingDetail = isEdit && detailQuery.isPending;
  const isDetailError = isEdit && detailQuery.isError && !detailQuery.data;
  const detailErrorMessage = detailQuery.isError
    ? mapAdminError(detailQuery.error, t).message
    : undefined;

  const clearServerError = useCallback(() => {
    setServerError(null);
  }, []);

  const onBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.ADMIN_PRODUCTS);
  }, [router]);

  const onRetryDetail = useCallback(() => {
    void detailQuery.refetch();
  }, [detailQuery]);

  const onSelectCategory = useCallback(
    (categoryId: string) => {
      const previousCategoryId = getValues('category');
      setValue('category', categoryId, { shouldDirty: true, shouldValidate: true });
      if (previousCategoryId !== categoryId) {
        setValue('subCategory', '', { shouldDirty: true, shouldValidate: false });
      }
      clearServerError();
    },
    [clearServerError, getValues, setValue],
  );

  const onSelectSubCategory = useCallback(
    (subCategoryId: string) => {
      setValue('subCategory', subCategoryId, { shouldDirty: true, shouldValidate: true });
      clearServerError();
    },
    [clearServerError, setValue],
  );

  const onSelectBrand = useCallback(
    (brandId: string) => {
      setValue('brand', brandId, { shouldDirty: true, shouldValidate: true });
      clearServerError();
    },
    [clearServerError, setValue],
  );

  const onAddColor = useCallback(
    (rawColor: string) => {
      const trimmed = rawColor.trim();
      if (!trimmed) {
        return;
      }

      const current = getValues('availableColors');
      const exists = current.some((item) => item.toLowerCase() === trimmed.toLowerCase());
      if (exists) {
        return;
      }

      setValue('availableColors', [...current, trimmed], { shouldDirty: true });
      clearServerError();
    },
    [clearServerError, getValues, setValue],
  );

  const onRemoveColor = useCallback(
    (color: string) => {
      const current = getValues('availableColors');
      setValue(
        'availableColors',
        current.filter((item) => item.toLowerCase() !== color.toLowerCase()),
        { shouldDirty: true },
      );
      clearServerError();
    },
    [clearServerError, getValues, setValue],
  );

  const onTogglePresetColor = useCallback(
    (color: string) => {
      const current = getValues('availableColors');
      const exists = current.some((item) => item.toLowerCase() === color.toLowerCase());
      if (exists) {
        onRemoveColor(color);
        return;
      }
      onAddColor(color);
    },
    [getValues, onAddColor, onRemoveColor],
  );

  const onSubmit = async (values: AdminProductFormValues) => {
    clearServerError();

    const price = Number(values.price.trim());
    const quantity = Number(values.quantity.trim());
    const discountRaw = values.priceAfterDiscount?.trim();
    const priceAfterDiscount = discountRaw ? Number(discountRaw) : undefined;
    const newCoverFile = coverImage?.file;
    const newGalleryFiles = galleryImages.flatMap((image) => (image.file ? [image.file] : []));

    try {
      if (isEdit && productId) {
        await updateMutation.mutateAsync({
          id: productId,
          payload: {
            title: values.title.trim(),
            description: values.description?.trim() ?? '',
            price,
            ...(priceAfterDiscount !== undefined ? { priceAfterDiscount } : {}),
            quantity,
            category: values.category,
            subCategory: values.subCategory,
            brand: values.brand,
            availableColors: values.availableColors,
            ...(newCoverFile ? { imageCover: newCoverFile } : {}),
            ...(newGalleryFiles.length > 0 ? { images: newGalleryFiles } : {}),
          },
        });
        notify(t('admin.products.toasts.updated'), { tone: 'success' });
      } else {
        await createMutation.mutateAsync({
          title: values.title.trim(),
          description: values.description?.trim() ?? '',
          price,
          ...(priceAfterDiscount !== undefined ? { priceAfterDiscount } : {}),
          quantity,
          category: values.category,
          subCategory: values.subCategory,
          brand: values.brand,
          availableColors: values.availableColors,
          ...(newCoverFile ? { imageCover: newCoverFile } : {}),
          ...(newGalleryFiles.length > 0 ? { images: newGalleryFiles } : {}),
        });
        notify(t('admin.products.toasts.created'), { tone: 'success' });
      }

      onBack();
    } catch (error) {
      const mapped = mapAdminError(error, t);
      let appliedFieldError = false;

      for (const [field, message] of Object.entries(mapped.fieldErrors)) {
        if (ADMIN_PRODUCT_FORM_FIELDS.has(field)) {
          if (field !== 'imageCover' && field !== 'images') {
            setError(field as keyof AdminProductFormValues, { type: 'server', message });
            appliedFieldError = true;
          }
        }
      }

      if (!appliedFieldError) {
        setServerError(mapped.message);
      } else if (mapped.message) {
        setServerError(mapped.message);
      }

      notify(mapped.message || t('admin.errors.generic'), { tone: 'error' });
    }
  };

  const submitForm = () => {
    void handleSubmit(onSubmit)();
  };

  return {
    isEdit,
    control,
    isLoadingDetail,
    isDetailError,
    detailErrorMessage,
    isSubmitting,
    serverError,
    coverImage,
    galleryImages,
    selectedCategoryId,
    selectedColors,
    categoryOptions,
    subCategoryOptions,
    brandOptions,
    isCategoriesLoading: categoriesQuery.isPending,
    isSubCategoriesLoading: Boolean(selectedCategoryId) && subCategoriesQuery.isPending,
    isBrandsLoading: brandsQuery.isPending,
    hasNoSubCategoriesForCategory,
    refs: {
      descriptionRef,
      priceRef,
      discountRef,
      quantityRef,
    },
    handlers: {
      onBack,
      onRetryDetail,
      onChangeCoverImage: setCoverImage,
      onChangeGalleryImages: setGalleryImages,
      onSelectCategory,
      onSelectSubCategory,
      onSelectBrand,
      onAddColor,
      onRemoveColor,
      onTogglePresetColor,
      clearServerError,
      submitForm,
    },
  };
}
