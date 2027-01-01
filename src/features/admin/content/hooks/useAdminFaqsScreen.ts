import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { mapAdminError } from '@/features/admin/shared';
import { useToast } from '@/hooks/useToast';
import { adminFaqFormRoute, ROUTES } from '@/navigation/routes';

import type { FaqDto } from '../types';
import { useDeleteAdminFaqMutation, useReorderAdminFaqsMutation } from './useAdminFaqsMutations';
import { useAdminFaqsQuery } from './useAdminFaqsQueries';

export function useAdminFaqsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { notify } = useToast();

  const faqsQuery = useAdminFaqsQuery();
  const reorderMutation = useReorderAdminFaqsMutation();
  const deleteMutation = useDeleteAdminFaqMutation();

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [faqToDelete, setFaqToDelete] = useState<FaqDto | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const faqs = useMemo(() => faqsQuery.data ?? [], [faqsQuery.data]);
  const isInitialLoading = faqsQuery.isLoading && faqs.length === 0;
  const isErrorState = faqsQuery.isError && faqs.length === 0;
  const isMutating = reorderMutation.isPending || deleteMutation.isPending;

  const onBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.ADMIN_CONTENT);
  }, [router]);

  const onAdd = useCallback(() => {
    router.push(adminFaqFormRoute());
  }, [router]);

  const onEdit = useCallback(
    (faq: FaqDto) => {
      router.push(adminFaqFormRoute(faq._id));
    },
    [router],
  );

  const onToggleExpand = useCallback((id: string) => {
    setExpandedId((current) => (current === id ? null : id));
  }, []);

  const moveFaq = useCallback(
    (index: number, direction: 'up' | 'down') => {
      if (isMutating) {
        return;
      }
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= faqs.length) {
        return;
      }

      const current = faqs[index];
      const neighbor = faqs[targetIndex];
      if (!current || !neighbor) {
        return;
      }

      let nextCurrentOrder = neighbor.order;
      let nextNeighborOrder = current.order;

      if (current.order === neighbor.order) {
        if (direction === 'up') {
          nextCurrentOrder = Math.max(0, current.order - 1);
          nextNeighborOrder =
            nextCurrentOrder === current.order ? current.order + 1 : current.order;
        } else {
          nextCurrentOrder = current.order + 1;
          nextNeighborOrder = current.order;
        }
      }

      void reorderMutation
        .mutateAsync({
          firstId: current._id,
          firstOrder: nextCurrentOrder,
          secondId: neighbor._id,
          secondOrder: nextNeighborOrder,
        })
        .then(() => {
          notify(t('admin.content.faqs.toasts.reordered'), { tone: 'success' });
        })
        .catch((error: unknown) => {
          const mapped = mapAdminError(error, t);
          notify(mapped.message, { tone: 'error' });
        });
    },
    [faqs, isMutating, notify, reorderMutation, t],
  );

  const onMoveUp = useCallback((index: number) => moveFaq(index, 'up'), [moveFaq]);
  const onMoveDown = useCallback((index: number) => moveFaq(index, 'down'), [moveFaq]);

  const onRequestDelete = useCallback(
    (faq: FaqDto) => {
      if (!isMutating) {
        setFaqToDelete(faq);
      }
    },
    [isMutating],
  );

  const onCancelDelete = useCallback(() => {
    if (!deleteMutation.isPending) {
      setFaqToDelete(null);
    }
  }, [deleteMutation.isPending]);

  const onConfirmDelete = useCallback(() => {
    if (!faqToDelete || deleteMutation.isPending) {
      return;
    }

    const targetId = faqToDelete._id;
    void deleteMutation
      .mutateAsync(targetId)
      .then(() => {
        setFaqToDelete(null);
        setExpandedId((current) => (current === targetId ? null : current));
        notify(t('admin.content.faqs.toasts.deleted'), { tone: 'success' });
      })
      .catch((error: unknown) => {
        const mapped = mapAdminError(error, t);
        setFaqToDelete(null);
        notify(mapped.message, { tone: 'error' });
      });
  }, [deleteMutation, faqToDelete, notify, t]);

  const onRefresh = useCallback(() => {
    setIsRefreshing(true);
    void faqsQuery.refetch().finally(() => {
      setIsRefreshing(false);
    });
  }, [faqsQuery]);

  const onRetry = useCallback(() => {
    void faqsQuery.refetch();
  }, [faqsQuery]);

  return {
    faqs,
    expandedId,
    faqToDelete,
    isInitialLoading,
    isErrorState,
    error: faqsQuery.error,
    isRefreshing,
    isReordering: reorderMutation.isPending,
    isDeleting: deleteMutation.isPending,
    isMutating,
    handlers: {
      onBack,
      onAdd,
      onEdit,
      onToggleExpand,
      onMoveUp,
      onMoveDown,
      onRequestDelete,
      onCancelDelete,
      onConfirmDelete,
      onRefresh,
      onRetry,
    },
  };
}
