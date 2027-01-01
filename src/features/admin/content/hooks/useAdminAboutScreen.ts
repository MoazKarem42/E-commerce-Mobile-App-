import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { mapAdminError } from '@/features/admin/shared';
import { useToast } from '@/hooks/useToast';
import { ROUTES } from '@/navigation/routes';

import { ADMIN_CONTENT_LIMITS } from '../constants';
import { adminAboutSectionSchema } from '../schemas';
import type { AboutSectionDto, AdminAboutDraft } from '../types';
import {
  useCreateAdminAboutMutation,
  useDeleteAdminAboutMutation,
  useReplaceAllAboutMutation,
  useUpdateAdminAboutMutation,
} from './useAdminAboutMutations';
import { useAdminAboutQuery } from './useAdminAboutQueries';

function toDrafts(sections: AboutSectionDto[]): AdminAboutDraft[] {
  return sections.map((section) => ({
    localKey: section._id,
    _id: section._id,
    title: section.title,
    description: section.description,
    isDirty: false,
  }));
}

function validateDraft(draft: AdminAboutDraft): {
  valid: boolean;
  titleError?: string;
  descriptionError?: string;
} {
  const result = adminAboutSectionSchema.safeParse({
    title: draft.title,
    description: draft.description,
  });
  if (result.success) {
    return { valid: true };
  }
  const fieldErrors = result.error.flatten().fieldErrors;
  return {
    valid: false,
    titleError: fieldErrors.title?.[0],
    descriptionError: fieldErrors.description?.[0],
  };
}

export function useAdminAboutScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { notify } = useToast();

  const aboutQuery = useAdminAboutQuery();
  const createMutation = useCreateAdminAboutMutation();
  const updateMutation = useUpdateAdminAboutMutation();
  const replaceAllMutation = useReplaceAllAboutMutation();
  const deleteMutation = useDeleteAdminAboutMutation();

  const [drafts, setDrafts] = useState<AdminAboutDraft[]>([]);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [draftToDelete, setDraftToDelete] = useState<AdminAboutDraft | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const localCounterRef = useRef(0);
  const hydratedRef = useRef(false);

  useEffect(() => {
    if (!aboutQuery.data) {
      return;
    }
    const hasLocalChanges = drafts.some((item) => item.isDirty || !item._id);
    if (!hydratedRef.current || !hasLocalChanges) {
      setDrafts(toDrafts(aboutQuery.data));
      hydratedRef.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aboutQuery.data]);

  const isInitialLoading = aboutQuery.isLoading && !aboutQuery.data;
  const isErrorState = aboutQuery.isError && !aboutQuery.data;
  const isSavingAll = replaceAllMutation.isPending;
  const isDeleting = deleteMutation.isPending;
  const isBusy =
    savingKey !== null ||
    isSavingAll ||
    isDeleting ||
    createMutation.isPending ||
    updateMutation.isPending;

  const canAddSection = drafts.length < ADMIN_CONTENT_LIMITS.ABOUT_MAX_SECTIONS;
  const showSaveAllBar = drafts.length === ADMIN_CONTENT_LIMITS.ABOUT_MAX_SECTIONS;
  const hasAnyDirty = drafts.some((draft) => draft.isDirty || !draft._id);

  const clearServerError = useCallback(() => {
    setServerError((current) => (current ? null : current));
  }, []);

  const onBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.ADMIN_CONTENT);
  }, [router]);

  const onFieldChange = useCallback(
    (localKey: string, field: 'title' | 'description', value: string) => {
      setServerError((current) => (current ? null : current));
      setDrafts((current) =>
        current.map((draft) =>
          draft.localKey === localKey
            ? {
                ...draft,
                [field]: value,
                isDirty: true,
                ...(field === 'title'
                  ? { titleError: undefined }
                  : { descriptionError: undefined }),
              }
            : draft,
        ),
      );
    },
    [],
  );

  const onAddDraft = useCallback(() => {
    if (!canAddSection || isBusy) {
      return;
    }
    localCounterRef.current += 1;
    const newKey = `draft-${localCounterRef.current}`;
    setDrafts((current) => [
      ...current,
      {
        localKey: newKey,
        title: '',
        description: '',
        isDirty: true,
      },
    ]);
  }, [canAddSection, isBusy]);

  const onSaveSection = useCallback(
    async (localKey: string) => {
      if (isBusy) {
        return;
      }
      const target = drafts.find((draft) => draft.localKey === localKey);
      if (!target) {
        return;
      }

      const validation = validateDraft(target);
      if (!validation.valid) {
        setDrafts((current) =>
          current.map((draft) =>
            draft.localKey === localKey
              ? {
                  ...draft,
                  titleError: validation.titleError,
                  descriptionError: validation.descriptionError,
                }
              : draft,
          ),
        );
        return;
      }

      setServerError(null);
      setSavingKey(localKey);

      try {
        if (target._id) {
          const updated = await updateMutation.mutateAsync({
            id: target._id,
            input: {
              title: target.title,
              description: target.description,
            },
          });
          setDrafts((current) =>
            current.map((draft) =>
              draft.localKey === localKey
                ? {
                    localKey: updated._id,
                    _id: updated._id,
                    title: updated.title,
                    description: updated.description,
                    isDirty: false,
                  }
                : draft,
            ),
          );
          notify(t('admin.content.about.toasts.updated'), { tone: 'success' });
        } else {
          const created = await createMutation.mutateAsync({
            title: target.title,
            description: target.description,
          });
          setDrafts((current) =>
            current.map((draft) =>
              draft.localKey === localKey
                ? {
                    localKey: created._id,
                    _id: created._id,
                    title: created.title,
                    description: created.description,
                    isDirty: false,
                  }
                : draft,
            ),
          );
          notify(t('admin.content.about.toasts.created'), { tone: 'success' });
        }
      } catch (error) {
        const mapped = mapAdminError(error, t);
        setServerError(mapped.message);
        notify(mapped.message, { tone: 'error' });
      } finally {
        setSavingKey(null);
      }
    },
    [createMutation, drafts, isBusy, notify, t, updateMutation],
  );

  const onSaveAll = useCallback(async () => {
    if (isBusy || drafts.length !== ADMIN_CONTENT_LIMITS.ABOUT_MAX_SECTIONS) {
      return;
    }

    let allValid = true;
    const validated = drafts.map((draft) => {
      const validation = validateDraft(draft);
      if (!validation.valid) {
        allValid = false;
      }
      return {
        ...draft,
        titleError: validation.titleError,
        descriptionError: validation.descriptionError,
      };
    });

    if (!allValid) {
      setDrafts(validated);
      return;
    }

    setServerError(null);

    try {
      const updatedSections = await replaceAllMutation.mutateAsync(
        drafts.map((draft) => ({
          title: draft.title,
          description: draft.description,
        })),
      );
      setDrafts(toDrafts(updatedSections));
      notify(t('admin.content.about.toasts.savedAll'), { tone: 'success' });
    } catch (error) {
      const mapped = mapAdminError(error, t);
      setServerError(mapped.message);
      notify(mapped.message, { tone: 'error' });
    }
  }, [drafts, isBusy, notify, replaceAllMutation, t]);

  const onRequestDelete = useCallback(
    (draft: AdminAboutDraft) => {
      if (isBusy) {
        return;
      }
      if (!draft._id) {
        setDrafts((current) => current.filter((item) => item.localKey !== draft.localKey));
        return;
      }
      setDraftToDelete(draft);
    },
    [isBusy],
  );

  const onCancelDelete = useCallback(() => {
    if (!deleteMutation.isPending) {
      setDraftToDelete(null);
    }
  }, [deleteMutation.isPending]);

  const onConfirmDelete = useCallback(() => {
    if (!draftToDelete?._id || deleteMutation.isPending) {
      return;
    }

    const targetId = draftToDelete._id;
    void deleteMutation
      .mutateAsync(targetId)
      .then(() => {
        setDraftToDelete(null);
        setDrafts((current) => current.filter((draft) => draft._id !== targetId));
        notify(t('admin.content.about.toasts.deleted'), { tone: 'success' });
      })
      .catch((error: unknown) => {
        const mapped = mapAdminError(error, t);
        setDraftToDelete(null);
        setServerError(mapped.message);
        notify(mapped.message, { tone: 'error' });
      });
  }, [deleteMutation, draftToDelete, notify, t]);

  const onRefresh = useCallback(() => {
    setIsRefreshing(true);
    void aboutQuery
      .refetch()
      .then((result) => {
        if (result.data) {
          setDrafts(toDrafts(result.data));
          setServerError(null);
        }
      })
      .finally(() => {
        setIsRefreshing(false);
      });
  }, [aboutQuery]);

  const onRetry = useCallback(() => {
    void aboutQuery.refetch();
  }, [aboutQuery]);

  return {
    drafts,
    maxSections: ADMIN_CONTENT_LIMITS.ABOUT_MAX_SECTIONS,
    canAddSection,
    showSaveAllBar,
    hasAnyDirty,
    savingKey,
    draftToDelete,
    serverError,
    isInitialLoading,
    isErrorState,
    error: aboutQuery.error,
    isRefreshing,
    isSavingAll,
    isDeleting,
    isBusy,
    handlers: {
      clearServerError,
      onBack,
      onFieldChange,
      onAddDraft,
      onSaveSection,
      onSaveAll,
      onRequestDelete,
      onCancelDelete,
      onConfirmDelete,
      onRefresh,
      onRetry,
    },
  };
}
