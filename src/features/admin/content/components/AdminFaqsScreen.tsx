import { FlashList, type ListRenderItemInfo } from '@shopify/flash-list';
import { HelpCircle } from 'lucide-react-native';
import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { ConfirmationDialog } from '@/components/feedback/ConfirmationDialog';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { AdminHeader } from '@/features/admin/shared';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { useAdminFaqsScreen } from '../hooks';
import type { FaqDto } from '../types';
import { AdminFaqRow } from './AdminFaqRow';
import { AdminFaqsSkeleton } from './AdminFaqsSkeleton';

export function AdminFaqsScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const {
    faqs,
    expandedId,
    faqToDelete,
    isInitialLoading,
    isErrorState,
    error,
    isRefreshing,
    isDeleting,
    isMutating,
    handlers,
  } = useAdminFaqsScreen();

  const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<FaqDto>) => (
      <View style={{ paddingBottom: theme.spacing.sm }}>
        <AdminFaqRow
          faq={item}
          index={index}
          isFirst={index === 0}
          isLast={index === faqs.length - 1}
          expanded={expandedId === item._id}
          disabled={isMutating}
          onToggleExpand={handlers.onToggleExpand}
          onMoveUp={handlers.onMoveUp}
          onMoveDown={handlers.onMoveDown}
          onEdit={handlers.onEdit}
          onDelete={handlers.onRequestDelete}
        />
      </View>
    ),
    [
      expandedId,
      faqs.length,
      handlers.onEdit,
      handlers.onMoveDown,
      handlers.onMoveUp,
      handlers.onRequestDelete,
      handlers.onToggleExpand,
      isMutating,
      theme.spacing.sm,
    ],
  );

  const keyExtractor = useCallback((item: FaqDto) => item._id, []);

  const renderEmpty = useCallback(
    () => (
      <EmptyState
        icon={HelpCircle}
        tone="brand"
        title={t('admin.content.faqs.emptyTitle')}
        description={t('admin.content.faqs.emptySubtitle')}
        actionLabel={t('admin.content.faqs.actions.create')}
        onAction={handlers.onAdd}
      />
    ),
    [handlers.onAdd, t],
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
        title={t('admin.content.faqs.title')}
        onBackPress={handlers.onBack}
        addLabel={t('admin.content.faqs.actions.create')}
        onAddPress={handlers.onAdd}
      />

      <View style={[styles.content, { paddingTop: theme.spacing.md }]}>
        {isInitialLoading ? (
          <View style={{ paddingHorizontal: theme.spacing.screenPadding }}>
            <AdminFaqsSkeleton />
          </View>
        ) : isErrorState ? (
          <View style={{ paddingHorizontal: theme.spacing.screenPadding }}>
            <ErrorState
              error={error}
              title={t('admin.errors.loadFailed')}
              retryLabel={t('admin.common.retry')}
              onRetry={handlers.onRetry}
            />
          </View>
        ) : (
          <FlashList
            data={faqs}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: theme.spacing.screenPadding,
              paddingBottom: theme.spacing.xxxl,
            }}
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={handlers.onRefresh}
                tintColor={theme.colors.accentBrand}
                colors={[theme.colors.accentBrand]}
              />
            }
            ListEmptyComponent={renderEmpty}
          />
        )}
      </View>

      <ConfirmationDialog
        visible={faqToDelete !== null}
        tone="danger"
        title={t('admin.content.faqs.deleteTitle')}
        description={t('admin.content.faqs.deleteMessage')}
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
  content: {
    flex: 1,
    width: '100%',
  },
});
