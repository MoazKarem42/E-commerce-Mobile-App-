import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { type Control, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { type AdminSelectOption, getSingleParam, mapAdminError } from '@/features/admin/shared';
import { useCurrentUserQuery } from '@/features/auth';
import { useDirection } from '@/hooks/useDirection';
import { useToast } from '@/hooks/useToast';
import { ROUTES } from '@/navigation/routes';
import type { AppLanguage } from '@/types/common';
import { formatTimestamp } from '@/utils/format';

import { ADMIN_CUSTOMER_ROLE_LABEL_KEYS, ADMIN_CUSTOMER_ROLES } from '../constants';
import { type AdminCustomerProfileFormValues, adminCustomerProfileSchema } from '../schemas';
import type { AuthUser, UpdateAdminCustomerInput, UserRole } from '../types';
import {
  useDeleteAdminCustomerMutation,
  useUpdateAdminCustomerMutation,
  useUpdateAdminCustomerRoleMutation,
} from './useAdminCustomersMutations';
import { useAdminCustomerQuery } from './useAdminCustomersQueries';

const CUSTOMER_FIELD_NAMES = new Set<keyof AdminCustomerProfileFormValues>([
  'name',
  'email',
  'phone',
]);

function isUserRole(value: string): value is UserRole {
  return value === 'user' || value === 'manager' || value === 'admin';
}

function formatCustomerDate(isoDate: string, language: AppLanguage): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return '—';
  }
  const locale = language === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US';
  try {
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(parsed);
  } catch {
    return formatTimestamp(parsed, 'MMM d, yyyy');
  }
}

export interface UseAdminCustomerDetailScreenResult {
  customer: AuthUser | undefined;
  formattedJoinedDate: string;
  control: Control<AdminCustomerProfileFormValues>;
  isSelf: boolean;
  isDirty: boolean;
  isLoadingDetail: boolean;
  isRefreshing: boolean;
  isDetailError: boolean;
  detailError: unknown;
  isUpdatingProfile: boolean;
  isUpdatingRole: boolean;
  isDeleting: boolean;
  isAnyPending: boolean;
  serverError: string | null;
  roleOptions: AdminSelectOption[];
  selectedRole: UserRole;
  canSubmitRole: boolean;
  isRoleConfirmVisible: boolean;
  isDeleteConfirmVisible: boolean;
  handlers: {
    clearServerError: () => void;
    onBack: () => void;
    onRefresh: () => void;
    onRetryDetail: () => void;
    onSubmitProfile: () => void;
    onRoleSelect: (value: string) => void;
    onRequestRoleUpdate: () => void;
    onCancelRoleUpdate: () => void;
    onConfirmRoleUpdate: () => void;
    onRequestDelete: () => void;
    onCancelDelete: () => void;
    onConfirmDelete: () => void;
  };
}

export function useAdminCustomerDetailScreen(): UseAdminCustomerDetailScreenResult {
  const router = useRouter();
  const { t } = useTranslation();
  const { language } = useDirection();
  const { notify } = useToast();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const customerId = getSingleParam(params.id);

  const detailQuery = useAdminCustomerQuery(customerId);
  const currentUserQuery = useCurrentUserQuery();
  const updateProfileMutation = useUpdateAdminCustomerMutation();
  const updateRoleMutation = useUpdateAdminCustomerRoleMutation();
  const deleteMutation = useDeleteAdminCustomerMutation();

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState<UserRole>('user');
  const [isRoleConfirmVisible, setIsRoleConfirmVisible] = useState(false);
  const [isDeleteConfirmVisible, setIsDeleteConfirmVisible] = useState(false);
  const hydratedIdRef = useRef<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { isDirty },
  } = useForm<AdminCustomerProfileFormValues>({
    resolver: zodResolver(adminCustomerProfileSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
    },
  });

  const customer = detailQuery.data;

  useEffect(() => {
    if (!customer || hydratedIdRef.current === customer._id) {
      return;
    }

    reset({
      name: customer.name,
      email: customer.email,
      phone: customer.phone ?? '',
    });
    setSelectedRole(customer.role);
    hydratedIdRef.current = customer._id;
  }, [customer, reset]);

  const isSelf = Boolean(
    customer && currentUserQuery.data && customer._id === currentUserQuery.data._id,
  );
  const isMissingId = !customerId;
  const isLoadingDetail = !isMissingId && detailQuery.isLoading && !customer;
  const isDetailError = isMissingId || (detailQuery.isError && !customer);
  const isUpdatingProfile = updateProfileMutation.isPending;
  const isUpdatingRole = updateRoleMutation.isPending;
  const isDeleting = deleteMutation.isPending;
  const isAnyPending = isUpdatingProfile || isUpdatingRole || isDeleting;
  const canSubmitRole = Boolean(
    customer && !isSelf && selectedRole !== customer.role && !isAnyPending,
  );

  const customerCreatedAt = customer?.createdAt;
  const formattedJoinedDate = useMemo(
    () => (customerCreatedAt ? formatCustomerDate(customerCreatedAt, language) : '—'),
    [customerCreatedAt, language],
  );

  const roleOptions = useMemo<AdminSelectOption[]>(
    () =>
      ADMIN_CUSTOMER_ROLES.map((role) => ({
        value: role,
        label: t(ADMIN_CUSTOMER_ROLE_LABEL_KEYS[role]),
      })),
    [t],
  );

  const clearServerError = useCallback(() => {
    setServerError((current) => (current ? null : current));
  }, []);

  const onBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.ADMIN_CUSTOMERS);
  }, [router]);

  const onRefresh = useCallback(() => {
    if (!customerId) {
      return;
    }
    setIsRefreshing(true);
    void detailQuery.refetch().finally(() => {
      setIsRefreshing(false);
    });
  }, [customerId, detailQuery]);

  const onRetryDetail = useCallback(() => {
    if (customerId) {
      void detailQuery.refetch();
    }
  }, [customerId, detailQuery]);

  const submitProfile = useCallback(
    async (values: AdminCustomerProfileFormValues) => {
      if (!customer || !customerId || isAnyPending) {
        return;
      }

      const payload: UpdateAdminCustomerInput = {};
      if (values.name !== customer.name) {
        payload.name = values.name;
      }
      if (values.email !== customer.email) {
        payload.email = values.email;
      }
      if (values.phone.length > 0 && values.phone !== (customer.phone ?? '')) {
        payload.phone = values.phone;
      }

      if (Object.keys(payload).length === 0) {
        reset({
          name: customer.name,
          email: customer.email,
          phone: customer.phone ?? '',
        });
        return;
      }

      setServerError(null);

      try {
        const updated = await updateProfileMutation.mutateAsync({
          id: customerId,
          input: payload,
        });
        reset({
          name: updated.name,
          email: updated.email,
          phone: updated.phone ?? '',
        });
        notify(t('admin.customers.toasts.profileUpdated'), { tone: 'success' });
      } catch (error) {
        const mapped = mapAdminError(error, t);
        let appliedFieldError = false;

        for (const [field, message] of Object.entries(mapped.fieldErrors)) {
          if (CUSTOMER_FIELD_NAMES.has(field as keyof AdminCustomerProfileFormValues)) {
            setError(field as keyof AdminCustomerProfileFormValues, { type: 'server', message });
            appliedFieldError = true;
          }
        }

        if (!appliedFieldError) {
          setServerError(mapped.message);
        }
        notify(mapped.message, { tone: 'error' });
      }
    },
    [customer, customerId, isAnyPending, notify, reset, setError, t, updateProfileMutation],
  );

  const onSubmitProfile = useCallback(() => {
    void handleSubmit(submitProfile)();
  }, [handleSubmit, submitProfile]);

  const onRoleSelect = useCallback(
    (value: string) => {
      if (isSelf || !isUserRole(value)) {
        return;
      }
      setSelectedRole(value);
    },
    [isSelf],
  );

  const onRequestRoleUpdate = useCallback(() => {
    if (!canSubmitRole) {
      return;
    }
    setIsRoleConfirmVisible(true);
  }, [canSubmitRole]);

  const onCancelRoleUpdate = useCallback(() => {
    if (!isUpdatingRole) {
      setIsRoleConfirmVisible(false);
    }
  }, [isUpdatingRole]);

  const onConfirmRoleUpdate = useCallback(() => {
    if (!customer || !customerId || isSelf || selectedRole === customer.role || isUpdatingRole) {
      return;
    }

    void updateRoleMutation
      .mutateAsync({
        id: customerId,
        input: { role: selectedRole },
      })
      .then((updated) => {
        setSelectedRole(updated.role);
        setIsRoleConfirmVisible(false);
        notify(t('admin.customers.toasts.roleUpdated'), { tone: 'success' });
      })
      .catch((error: unknown) => {
        const mapped = mapAdminError(error, t);
        setIsRoleConfirmVisible(false);
        notify(mapped.message, { tone: 'error' });
      });
  }, [customer, customerId, isSelf, isUpdatingRole, notify, selectedRole, t, updateRoleMutation]);

  const onRequestDelete = useCallback(() => {
    if (!customer || isSelf || isAnyPending) {
      return;
    }
    setIsDeleteConfirmVisible(true);
  }, [customer, isAnyPending, isSelf]);

  const onCancelDelete = useCallback(() => {
    if (!isDeleting) {
      setIsDeleteConfirmVisible(false);
    }
  }, [isDeleting]);

  const onConfirmDelete = useCallback(() => {
    if (!customer || !customerId || isSelf || isDeleting) {
      return;
    }

    void deleteMutation
      .mutateAsync(customerId)
      .then(() => {
        setIsDeleteConfirmVisible(false);
        notify(t('admin.customers.toasts.deletedSuccess'), { tone: 'success' });
        onBack();
      })
      .catch((error: unknown) => {
        const mapped = mapAdminError(error, t);
        setIsDeleteConfirmVisible(false);
        notify(mapped.message, { tone: 'error' });
      });
  }, [customer, customerId, deleteMutation, isDeleting, isSelf, notify, onBack, t]);

  return {
    customer,
    formattedJoinedDate,
    control,
    isSelf,
    isDirty,
    isLoadingDetail,
    isRefreshing,
    isDetailError,
    detailError: detailQuery.error,
    isUpdatingProfile,
    isUpdatingRole,
    isDeleting,
    isAnyPending,
    serverError,
    roleOptions,
    selectedRole,
    canSubmitRole,
    isRoleConfirmVisible,
    isDeleteConfirmVisible,
    handlers: {
      clearServerError,
      onBack,
      onRefresh,
      onRetryDetail,
      onSubmitProfile,
      onRoleSelect,
      onRequestRoleUpdate,
      onCancelRoleUpdate,
      onConfirmRoleUpdate,
      onRequestDelete,
      onCancelDelete,
      onConfirmDelete,
    },
  };
}
