import { Info, Plus } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { ConfirmationDialog } from '@/components/feedback/ConfirmationDialog';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { InlineBanner } from '@/components/feedback/InlineBanner';
import { Skeleton } from '@/components/feedback/Skeleton';
import { StickyActionBar } from '@/components/layout/StickyActionBar';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { AdminHeader } from '@/features/admin/shared';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { ADMIN_CONTENT_LIMITS } from '../constants';
import { useAdminAboutScreen } from '../hooks';
import { AdminAboutSectionCard } from './AdminAboutSectionCard';

function AdminAboutSkeleton() {
  const { theme } = useAppTheme();

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={{ gap: theme.spacing.lg }}
    >
      {Array.from({ length: ADMIN_CONTENT_LIMITS.SKELETON_ABOUT_COUNT }).map((_, index) => (
        <AppCard key={index} variant="surface" padding="lg" bordered>
          <View style={{ gap: theme.spacing.md }}>
            <Skeleton width="35%" height={theme.spacing.md} radius="xs" />
            <Skeleton width="100%" height={theme.sizing.inputHeight.md} radius="input" />
            <Skeleton
              width="100%"
              height={ADMIN_CONTENT_LIMITS.ABOUT_TEXT_AREA_MIN_HEIGHT}
              radius="input"
            />
            <Skeleton width="100%" height={theme.sizing.buttonHeight.md} radius="button" />
          </View>
        </AppCard>
      ))}
    </View>
  );
}

export function AdminAboutScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const {
    drafts,
    maxSections,
    canAddSection,
    showSaveAllBar,
    savingKey,
    draftToDelete,
    serverError,
    isInitialLoading,
    isErrorState,
    error,
    isRefreshing,
    isSavingAll,
    isDeleting,
    isBusy,
    handlers,
  } = useAdminAboutScreen();

  const slotBadge = (
    <StatusBadge
      label={t('admin.content.about.slotsBadge', { count: drafts.length, max: maxSections })}
      tone={drafts.length >= maxSections ? 'info' : 'neutral'}
    />
  );

  return (
    <ScreenContainer
      scroll={false}
      padded={false}
      backgroundVariant="primary"
      edges={['bottom', 'left', 'right']}
    >
      <AdminHeader
        variant="subpage"
        title={t('admin.content.about.title')}
        onBackPress={handlers.onBack}
        rightSlot={slotBadge}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingHorizontal: theme.spacing.screenPadding,
              paddingTop: theme.spacing.lg,
              paddingBottom: theme.spacing.xxl,
              gap: theme.spacing.lg,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handlers.onRefresh}
              tintColor={theme.colors.accentBrand}
              colors={[theme.colors.accentBrand]}
            />
          }
        >
          <InlineBanner tone="info" message={t('admin.content.about.infoBanner')} />

          {serverError ? (
            <InlineBanner
              tone="danger"
              message={serverError}
              onDismiss={handlers.clearServerError}
            />
          ) : null}

          {isInitialLoading ? (
            <AdminAboutSkeleton />
          ) : isErrorState ? (
            <ErrorState
              error={error}
              title={t('admin.errors.loadFailed')}
              retryLabel={t('admin.common.retry')}
              onRetry={handlers.onRetry}
            />
          ) : drafts.length === 0 ? (
            <EmptyState
              icon={Info}
              tone="brand"
              title={t('admin.content.about.emptyTitle')}
              description={t('admin.content.about.emptySubtitle')}
              actionLabel={t('admin.content.about.actions.addSection')}
              onAction={handlers.onAddDraft}
            />
          ) : (
            <View style={{ gap: theme.spacing.lg }}>
              {drafts.map((draft, index) => (
                <AdminAboutSectionCard
                  key={draft.localKey}
                  draft={draft}
                  index={index}
                  isSaving={savingKey === draft.localKey}
                  disabled={isBusy}
                  onFieldChange={handlers.onFieldChange}
                  onSave={(localKey) => {
                    void handlers.onSaveSection(localKey);
                  }}
                  onDelete={handlers.onRequestDelete}
                />
              ))}

              {canAddSection ? (
                <AppButton
                  label={t('admin.content.about.actions.addSection')}
                  variant="outline"
                  size="lg"
                  fullWidth
                  disabled={isBusy}
                  startIcon={
                    <Plus size={theme.sizing.iconSize.md} color={theme.colors.textPrimary} />
                  }
                  onPress={handlers.onAddDraft}
                />
              ) : null}
            </View>
          )}
        </ScrollView>

        {!isInitialLoading && !isErrorState && showSaveAllBar ? (
          <StickyActionBar includeSafeAreaBottom={false}>
            <AppButton
              label={
                isSavingAll
                  ? t('admin.content.about.actions.savingAll')
                  : t('admin.content.about.actions.saveAll')
              }
              variant="primary"
              size="lg"
              fullWidth
              loading={isSavingAll}
              disabled={isBusy && !isSavingAll}
              onPress={() => {
                void handlers.onSaveAll();
              }}
            />
          </StickyActionBar>
        ) : null}
      </KeyboardAvoidingView>

      <ConfirmationDialog
        visible={draftToDelete !== null}
        tone="danger"
        title={t('admin.content.about.deleteTitle')}
        description={t('admin.content.about.deleteMessage', {
          title: draftToDelete?.title ?? '',
        })}
        cancelLabel={t('admin.common.cancel')}
        confirmLabel={isDeleting ? t('admin.common.deleting') : t('admin.common.delete')}
        loading={isDeleting}
        onCancel={handlers.onCancelDelete}
        onConfirm={handlers.onConfirmDelete}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
});
