import type { FlashListRef } from '@shopify/flash-list';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { DEFAULT_PAGE_LIMIT, DEFAULT_PAGE_NUMBER } from '@/constants/pagination';
import { mapAdminError } from '@/features/admin/shared';
import { useDebounce } from '@/hooks/useDebounce';
import { useDirection } from '@/hooks/useDirection';
import { useToast } from '@/hooks/useToast';
import { ROUTES } from '@/navigation/routes';
import { queryKeys } from '@/services/query/query-keys';
import type { AppLanguage } from '@/types/common';
import { formatTimestamp } from '@/utils/format';

import { ADMIN_CONTENT_LIMITS } from '../constants';
import type {
  AdminContactMessageDto,
  AdminContactReadFilter,
  AdminContactStatus,
  AdminContactStatusFilter,
} from '../types';
import {
  useDeleteAdminContactMutation,
  useUpdateAdminContactMutation,
} from './useAdminContactsMutations';
import { useAdminContactDetailQuery, useAdminContactsQuery } from './useAdminContactsQueries';

export function formatAdminContactDate(isoDate: string | undefined, language: AppLanguage): string {
  if (!isoDate) {
    return '—';
  }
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

export function useAdminContactMessagesScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { language } = useDirection();
  const { notify } = useToast();

  const listRef = useRef<FlashListRef<AdminContactMessageDto>>(null);
  const hydratedDetailRef = useRef<string | null>(null);
  const invalidatedDetailRef = useRef<string | null>(null);

  const [page, setPage] = useState(DEFAULT_PAGE_NUMBER);
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, ADMIN_CONTENT_LIMITS.SEARCH_DEBOUNCE_MS);
  const [statusFilter, setStatusFilter] = useState<AdminContactStatusFilter>('all');
  const [readFilter, setReadFilter] = useState<AdminContactReadFilter>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [selectedContactId, setSelectedContactId] = useState<string | null>(null);
  const [contactToDelete, setContactToDelete] = useState<AdminContactMessageDto | null>(null);

  const [editStatus, setEditStatus] = useState<AdminContactStatus>('pending');
  const [editIsRead, setEditIsRead] = useState(true);
  const [editReply, setEditReply] = useState('');
  const [sheetError, setSheetError] = useState<string | null>(null);

  const prevFiltersRef = useRef({
    search: debouncedSearch,
    status: statusFilter,
    read: readFilter,
  });

  useEffect(() => {
    const prev = prevFiltersRef.current;
    if (
      prev.search !== debouncedSearch ||
      prev.status !== statusFilter ||
      prev.read !== readFilter
    ) {
      prevFiltersRef.current = {
        search: debouncedSearch,
        status: statusFilter,
        read: readFilter,
      };
      setPage(DEFAULT_PAGE_NUMBER);
    }
  }, [debouncedSearch, readFilter, statusFilter]);

  const contactsQuery = useAdminContactsQuery({
    page,
    limit: DEFAULT_PAGE_LIMIT,
    search: debouncedSearch || undefined,
    status: statusFilter === 'all' ? undefined : statusFilter,
    isRead: readFilter === 'all' ? undefined : readFilter === 'read',
  });

  // Lifted here so GET /contact/:id runs from the hook and invalidates read state immediately.
  const detailQuery = useAdminContactDetailQuery(selectedContactId ?? undefined);
  const updateMutation = useUpdateAdminContactMutation();
  const deleteMutation = useDeleteAdminContactMutation();

  const detailContact = detailQuery.data;

  useEffect(() => {
    if (!selectedContactId || !detailContact || detailContact._id !== selectedContactId) {
      return;
    }

    const fetchStamp = `${detailContact._id}:${detailQuery.dataUpdatedAt}`;

    if (invalidatedDetailRef.current !== fetchStamp) {
      invalidatedDetailRef.current = fetchStamp;
      void Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.contacts.lists() }),
        queryClient.invalidateQueries({ queryKey: queryKeys.admin.counts() }),
      ]);
    }

    if (hydratedDetailRef.current !== fetchStamp) {
      hydratedDetailRef.current = fetchStamp;
      setEditStatus(detailContact.status);
      setEditIsRead(detailContact.isRead);
      setEditReply(detailContact.reply ?? '');
      setSheetError(null);
    }
  }, [detailContact, detailQuery.dataUpdatedAt, queryClient, selectedContactId]);

  const messages = contactsQuery.data?.items ?? [];
  const meta = contactsQuery.data?.meta;
  const totalCount = meta?.totalItems;
  const isFiltered =
    debouncedSearch.trim().length > 0 || statusFilter !== 'all' || readFilter !== 'all';
  const isInitialLoading = contactsQuery.isLoading && !contactsQuery.data;
  const isErrorState = contactsQuery.isError && !contactsQuery.data;
  const isFetchingPage = contactsQuery.isFetching && Boolean(contactsQuery.data) && !isRefreshing;

  const formatDate = useCallback(
    (isoDate: string | undefined): string => formatAdminContactDate(isoDate, language),
    [language],
  );

  const onBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.ADMIN_CONTENT);
  }, [router]);

  const onSearchChange = useCallback((value: string) => {
    setSearchInput(value);
  }, []);

  const onSelectStatusFilter = useCallback((value: AdminContactStatusFilter) => {
    setStatusFilter(value);
  }, []);

  const onSelectReadFilter = useCallback((value: AdminContactReadFilter) => {
    setReadFilter(value);
  }, []);

  const onClearFilters = useCallback(() => {
    setSearchInput('');
    setStatusFilter('all');
    setReadFilter('all');
    setPage(DEFAULT_PAGE_NUMBER);
  }, []);

  const onPageChange = useCallback((nextPage: number) => {
    setPage(nextPage);
    listRef.current?.scrollToOffset({ offset: 0, animated: true });
  }, []);

  const onOpenContact = useCallback((contact: AdminContactMessageDto) => {
    hydratedDetailRef.current = null;
    invalidatedDetailRef.current = null;
    setSheetError(null);
    setEditStatus(contact.status);
    setEditIsRead(true);
    setEditReply(contact.reply ?? '');
    setSelectedContactId(contact._id);
  }, []);

  const onCloseSheet = useCallback(() => {
    if (!updateMutation.isPending) {
      setSelectedContactId(null);
      setSheetError(null);
    }
  }, [updateMutation.isPending]);

  const onRetryDetail = useCallback(() => {
    void detailQuery.refetch();
  }, [detailQuery]);

  const onSaveChanges = useCallback(() => {
    if (!selectedContactId || updateMutation.isPending) {
      return;
    }

    setSheetError(null);
    void updateMutation
      .mutateAsync({
        id: selectedContactId,
        input: {
          status: editStatus,
          isRead: editIsRead,
          reply: editReply,
        },
      })
      .then(() => {
        notify(t('admin.content.contact.toasts.updated'), { tone: 'success' });
        setSelectedContactId(null);
      })
      .catch((error: unknown) => {
        const mapped = mapAdminError(error, t);
        setSheetError(mapped.message);
        notify(mapped.message, { tone: 'error' });
      });
  }, [editIsRead, editReply, editStatus, notify, selectedContactId, t, updateMutation]);

  const onRequestDelete = useCallback(
    (contact: AdminContactMessageDto) => {
      if (deleteMutation.isPending || updateMutation.isPending) {
        return;
      }
      // Close bottom sheet before opening ConfirmationDialog to avoid stacked modals.
      setSelectedContactId(null);
      setSheetError(null);
      setContactToDelete(contact);
    },
    [deleteMutation.isPending, updateMutation.isPending],
  );

  const onCancelDelete = useCallback(() => {
    if (!deleteMutation.isPending) {
      setContactToDelete(null);
    }
  }, [deleteMutation.isPending]);

  const onConfirmDelete = useCallback(() => {
    if (!contactToDelete || deleteMutation.isPending) {
      return;
    }

    const targetId = contactToDelete._id;
    void deleteMutation
      .mutateAsync(targetId)
      .then(() => {
        setContactToDelete(null);
        notify(t('admin.content.contact.toasts.deleted'), { tone: 'success' });
      })
      .catch((error: unknown) => {
        const mapped = mapAdminError(error, t);
        setContactToDelete(null);
        notify(mapped.message, { tone: 'error' });
      });
  }, [contactToDelete, deleteMutation, notify, t]);

  const onClearSheetError = useCallback(() => {
    setSheetError(null);
  }, []);

  const onRefresh = useCallback(() => {
    setIsRefreshing(true);
    if (page !== DEFAULT_PAGE_NUMBER) {
      setPage(DEFAULT_PAGE_NUMBER);
      void queryClient
        .invalidateQueries({ queryKey: queryKeys.admin.contacts.lists() })
        .finally(() => {
          setIsRefreshing(false);
        });
      return;
    }
    void contactsQuery.refetch().finally(() => {
      setIsRefreshing(false);
    });
  }, [contactsQuery, page, queryClient]);

  const onRetry = useCallback(() => {
    void contactsQuery.refetch();
  }, [contactsQuery]);

  return {
    listRef,
    messages,
    meta,
    totalCount,
    page,
    searchInput,
    statusFilter,
    readFilter,
    isFiltered,
    isInitialLoading,
    isErrorState,
    isFetchingPage,
    isRefreshing,
    error: contactsQuery.error,
    selectedContactId,
    detailContact,
    isDetailLoading: detailQuery.isLoading && !detailContact,
    isDetailError: detailQuery.isError && !detailContact,
    detailError: detailQuery.error,
    editStatus,
    editIsRead,
    editReply,
    sheetError,
    isSaving: updateMutation.isPending,
    contactToDelete,
    isDeleting: deleteMutation.isPending,
    formatDate,
    handlers: {
      onBack,
      onSearchChange,
      onSelectStatusFilter,
      onSelectReadFilter,
      onClearFilters,
      onPageChange,
      onOpenContact,
      onCloseSheet,
      onRetryDetail,
      onEditStatusChange: setEditStatus,
      onEditIsReadChange: setEditIsRead,
      onEditReplyChange: setEditReply,
      onClearSheetError,
      onSaveChanges,
      onRequestDelete,
      onCancelDelete,
      onConfirmDelete,
      onRefresh,
      onRetry,
    },
  };
}
