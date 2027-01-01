import { FlashList, type ListRenderItemInfo } from '@shopify/flash-list';
import { Inbox, Search } from 'lucide-react-native';
import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { ConfirmationDialog } from '@/components/feedback/ConfirmationDialog';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { SearchInput } from '@/components/forms/SearchInput';
import { AppBadge } from '@/components/ui/AppBadge';
import { FilterChip } from '@/components/ui/FilterChip';
import { Pagination } from '@/components/ui/Pagination';
import { DEFAULT_PAGE_LIMIT } from '@/constants/pagination';
import { AdminHeader } from '@/features/admin/shared';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { ADMIN_CONTACT_READ_FILTERS, ADMIN_CONTACT_STATUS_FILTERS } from '../constants';
import { useAdminContactMessagesScreen } from '../hooks';
import type {
  AdminContactMessageDto,
  AdminContactReadFilter,
  AdminContactStatusFilter,
} from '../types';
import { AdminContactDetailSheet } from './AdminContactDetailSheet';
import { AdminContactMessageRow } from './AdminContactMessageRow';
import { AdminContactsSkeleton } from './AdminContactsSkeleton';

export function AdminContactMessagesScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const {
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
    error,
    selectedContactId,
    detailContact,
    isDetailLoading,
    isDetailError,
    detailError,
    editStatus,
    editIsRead,
    editReply,
    sheetError,
    isSaving,
    contactToDelete,
    isDeleting,
    formatDate,
    handlers,
  } = useAdminContactMessagesScreen();

  const getStatusFilterLabel = useCallback(
    (value: AdminContactStatusFilter) => {
      switch (value) {
        case 'pending':
          return t('admin.content.contact.statusPending');
        case 'in-progress':
          return t('admin.content.contact.statusInProgress');
        case 'resolved':
          return t('admin.content.contact.statusResolved');
        default:
          return t('admin.content.contact.statusAll');
      }
    },
    [t],
  );

  const getReadFilterLabel = useCallback(
    (value: AdminContactReadFilter) => {
      switch (value) {
        case 'unread':
          return t('admin.content.contact.readUnread');
        case 'read':
          return t('admin.content.contact.readRead');
        default:
          return t('admin.content.contact.readAll');
      }
    },
    [t],
  );

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<AdminContactMessageDto>) => (
      <View style={{ paddingBottom: theme.spacing.sm }}>
        <AdminContactMessageRow
          message={item}
          formattedDate={formatDate(item.createdAt)}
          onPress={handlers.onOpenContact}
        />
      </View>
    ),
    [formatDate, handlers.onOpenContact, theme.spacing.sm],
  );

  const keyExtractor = useCallback((item: AdminContactMessageDto) => item._id, []);

  const renderEmpty = useCallback(() => {
    if (isFiltered) {
      return (
        <EmptyState
          icon={Search}
          title={t('admin.content.contact.noResultsTitle')}
          description={t('admin.content.contact.noResultsSubtitle')}
          actionLabel={t('admin.common.clearFilters')}
          onAction={handlers.onClearFilters}
        />
      );
    }

    return (
      <EmptyState
        icon={Inbox}
        tone="brand"
        title={t('admin.content.contact.emptyTitle')}
        description={t('admin.content.contact.emptySubtitle')}
      />
    );
  }, [handlers.onClearFilters, isFiltered, t]);

  const countBadge =
    totalCount !== undefined ? (
      <AppBadge
        label={t('admin.common.totalCount', { count: totalCount })}
        tone="neutral"
        size="sm"
      />
    ) : undefined;

  return (
    <ScreenContainer
      scroll={false}
      padded={false}
      backgroundVariant="primary"
      edges={['bottom', 'left', 'right']}
    >
      <AdminHeader
        variant="subpage"
        title={t('admin.content.contact.title')}
        onBackPress={handlers.onBack}
        rightSlot={countBadge}
      />

      <View
        style={[
          styles.controls,
          {
            paddingHorizontal: theme.spacing.screenPadding,
            paddingTop: theme.spacing.md,
            paddingBottom: theme.spacing.sm,
            gap: theme.spacing.sm,
          },
        ]}
      >
        <SearchInput
          value={searchInput}
          onChangeText={handlers.onSearchChange}
          placeholder={t('admin.content.contact.searchPlaceholder')}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.chipRow, { gap: theme.spacing.xs }]}
        >
          {ADMIN_CONTACT_STATUS_FILTERS.map((filter) => (
            <FilterChip
              key={filter}
              label={getStatusFilterLabel(filter)}
              selected={statusFilter === filter}
              onPress={() => handlers.onSelectStatusFilter(filter)}
            />
          ))}
        </ScrollView>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.chipRow, { gap: theme.spacing.xs }]}
        >
          {ADMIN_CONTACT_READ_FILTERS.map((filter) => (
            <FilterChip
              key={filter}
              label={getReadFilterLabel(filter)}
              selected={readFilter === filter}
              onPress={() => handlers.onSelectReadFilter(filter)}
            />
          ))}
        </ScrollView>
      </View>

      <View style={styles.content}>
        {isInitialLoading ? (
          <View style={{ paddingHorizontal: theme.spacing.screenPadding }}>
            <AdminContactsSkeleton />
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
            ref={listRef}
            data={messages}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: theme.spacing.screenPadding,
              paddingTop: theme.spacing.xs,
              paddingBottom: theme.spacing.lg,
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

      {!isInitialLoading && !isErrorState && meta ? (
        <Pagination
          page={meta.page || page}
          totalPages={meta.totalPages}
          totalItems={meta.totalItems}
          pageSize={meta.limit || DEFAULT_PAGE_LIMIT}
          hasNextPage={meta.hasNextPage}
          hasPreviousPage={meta.hasPreviousPage}
          isLoading={isFetchingPage}
          onPageChange={handlers.onPageChange}
        />
      ) : null}

      <AdminContactDetailSheet
        visible={selectedContactId !== null}
        contact={detailContact}
        isLoading={isDetailLoading}
        isError={isDetailError}
        error={detailError}
        status={editStatus}
        isRead={editIsRead}
        reply={editReply}
        sheetError={sheetError}
        isSaving={isSaving}
        isDeleting={isDeleting}
        formattedDate={formatDate(detailContact?.createdAt)}
        onClose={handlers.onCloseSheet}
        onRetry={handlers.onRetryDetail}
        onStatusChange={handlers.onEditStatusChange}
        onIsReadChange={handlers.onEditIsReadChange}
        onReplyChange={handlers.onEditReplyChange}
        onClearError={handlers.onClearSheetError}
        onSave={handlers.onSaveChanges}
        onRequestDelete={handlers.onRequestDelete}
      />

      <ConfirmationDialog
        visible={contactToDelete !== null}
        tone="danger"
        title={t('admin.content.contact.deleteTitle')}
        description={t('admin.content.contact.deleteConfirmMessage')}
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
  controls: {
    width: '100%',
  },
  chipRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    width: '100%',
  },
});
