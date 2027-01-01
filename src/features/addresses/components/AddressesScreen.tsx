import { MapPin, Plus } from 'lucide-react-native';
import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, type ListRenderItem, RefreshControl, StyleSheet, View } from 'react-native';

import { AddressCard } from '@/components/commerce/AddressCard';
import { ConfirmationDialog } from '@/components/feedback/ConfirmationDialog';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { AddressCardSkeleton } from '@/components/feedback/Skeleton';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { StickyActionBar } from '@/components/layout/StickyActionBar';
import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { type AddressCardViewModel, useAddressesScreen } from '../hooks/useAddressesScreen';
import { AddressFormSheet } from './AddressFormSheet';

const SKELETON_ROWS = [0, 1, 2];

export function AddressesScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const {
    addressCards,
    isInitialLoading,
    isError,
    isEmpty,
    error,
    errorMessage,
    isRefreshing,
    isFormSheetVisible,
    editingAddress,
    isDeleteDialogVisible,
    isDeleting,
    handlers,
  } = useAddressesScreen();

  const keyExtractor = useCallback((item: AddressCardViewModel) => item.id, []);

  const renderListHeader = useCallback(
    () => (
      <AppText variant="bodySmall" color="textSecondary" style={{ marginBottom: theme.spacing.xs }}>
        {t('addresses.subtitle')}
      </AppText>
    ),
    [t, theme.spacing.xs],
  );

  const renderItem = useCallback<ListRenderItem<AddressCardViewModel>>(
    ({ item }) => (
      <AddressCard
        mode="manage"
        label={item.alias}
        phone={item.phone}
        addressLine={item.addressLine}
        editLabel={t('addresses.edit')}
        deleteLabel={t('addresses.delete')}
        onEdit={() => handlers.handleEdit(item.id)}
        onDelete={() => handlers.handleOpenDelete(item.id)}
      />
    ),
    [handlers, t],
  );

  const header = (
    <ScreenHeader
      variant="stack"
      title={t('addresses.title')}
      showBack
      onBackPress={handlers.handleBack}
    />
  );

  const stickyFooter =
    !isInitialLoading && !isError && !isEmpty ? (
      <StickyActionBar>
        <AppButton
          label={t('addresses.addButton')}
          variant="primary"
          size="lg"
          fullWidth
          startIcon={<Plus size={theme.sizing.iconSize.sm} color={theme.colors.accentForeground} />}
          onPress={handlers.handleAdd}
        />
      </StickyActionBar>
    ) : undefined;

  return (
    <ScreenContainer
      scroll={false}
      padded={false}
      edges={stickyFooter ? ['top', 'left', 'right'] : ['top', 'bottom', 'left', 'right']}
      stickyFooter={stickyFooter}
    >
      {header}

      {isInitialLoading ? (
        <View
          style={[
            styles.skeletonList,
            {
              paddingHorizontal: theme.spacing.screenPadding,
              paddingTop: theme.spacing.lg,
              gap: theme.spacing.listGap,
            },
          ]}
        >
          {SKELETON_ROWS.map((index) => (
            <AddressCardSkeleton key={index} />
          ))}
        </View>
      ) : isError ? (
        <View
          style={[
            styles.stateContainer,
            {
              paddingHorizontal: theme.spacing.screenPadding,
              paddingTop: theme.spacing.xl,
            },
          ]}
        >
          <ErrorState
            error={error}
            title={t('errors.unexpectedTitle')}
            description={errorMessage}
            retryLabel={t('common.retry')}
            onRetry={handlers.handleRetry}
          />
        </View>
      ) : isEmpty ? (
        <View style={[styles.centeredState, { paddingHorizontal: theme.spacing.screenPadding }]}>
          <EmptyState
            icon={MapPin}
            title={t('addresses.emptyTitle')}
            description={t('addresses.emptyDescription')}
            actionLabel={t('addresses.emptyCta')}
            actionVariant="primary"
            onAction={handlers.handleAdd}
          />
        </View>
      ) : (
        <FlatList
          data={addressCards}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          ListHeaderComponent={renderListHeader}
          contentContainerStyle={[
            styles.listContent,
            {
              paddingHorizontal: theme.spacing.screenPadding,
              paddingTop: theme.spacing.lg,
              paddingBottom: theme.spacing.xxxl,
              gap: theme.spacing.listGap,
            },
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={() => void handlers.handleRefresh()}
              tintColor={theme.colors.accent}
            />
          }
        />
      )}

      <AddressFormSheet
        visible={isFormSheetVisible}
        address={editingAddress}
        onClose={handlers.handleCloseFormSheet}
      />

      <ConfirmationDialog
        visible={isDeleteDialogVisible}
        tone="danger"
        title={t('addresses.deleteDialogTitle')}
        description={t('addresses.deleteDialogDescription')}
        confirmLabel={t('addresses.deleteConfirm')}
        cancelLabel={t('common.cancel')}
        loading={isDeleting}
        onConfirm={() => void handlers.handleConfirmDelete()}
        onCancel={handlers.handleCloseDelete}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  skeletonList: {
    flex: 1,
  },
  skeletonCard: {
    width: '100%',
  },
  stateContainer: {
    flex: 1,
  },
  centeredState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    flexGrow: 1,
  },
});
