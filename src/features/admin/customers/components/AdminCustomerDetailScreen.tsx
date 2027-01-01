import { Heart, MapPin, ShieldAlert } from 'lucide-react-native';
import React, { type ComponentRef, useRef } from 'react';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  type TextInput,
  View,
} from 'react-native';

import { AddressCard } from '@/components/commerce/AddressCard';
import { ConfirmationDialog } from '@/components/feedback/ConfirmationDialog';
import { ErrorState } from '@/components/feedback/ErrorState';
import { InlineBanner } from '@/components/feedback/InlineBanner';
import { AppInput } from '@/components/forms/AppInput';
import { AppAvatar } from '@/components/ui/AppAvatar';
import { AppBadge } from '@/components/ui/AppBadge';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { StatusBadge } from '@/components/ui/StatusBadge';
import {
  AdminHeader,
  AdminSelectField,
  AdminStatCard,
  translateAdminValidationMessage,
} from '@/features/admin/shared';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { ADMIN_CUSTOMER_ROLE_BADGE_TONES, ADMIN_CUSTOMER_ROLE_LABEL_KEYS } from '../constants';
import { useAdminCustomerDetailScreen } from '../hooks';
import type { AuthAddress } from '../types';
import { AdminCustomerDetailSkeleton } from './AdminCustomerDetailSkeleton';

function formatAddressLine(address: AuthAddress): string {
  const parts = [address.details, address.city, address.postalCode]
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part && part.length > 0));
  return parts.join(', ');
}

export function AdminCustomerDetailScreen() {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();
  const { t } = useTranslation();
  const emailInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const phoneInputRef = useRef<ComponentRef<typeof TextInput>>(null);

  const {
    customer,
    formattedJoinedDate,
    control,
    isSelf,
    isDirty,
    isLoadingDetail,
    isRefreshing,
    isDetailError,
    detailError,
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
    handlers,
  } = useAdminCustomerDetailScreen();

  const statusBadge = customer ? (
    <StatusBadge
      label={
        customer.active ? t('admin.customers.status.active') : t('admin.customers.status.inactive')
      }
      tone={customer.active ? 'success' : 'neutral'}
    />
  ) : undefined;

  const phoneText = customer?.phone?.trim() || null;

  return (
    <ScreenContainer
      scroll={false}
      padded={false}
      backgroundVariant="primary"
      edges={['bottom', 'left', 'right']}
    >
      <AdminHeader
        variant="subpage"
        eyebrow={t('admin.nav.managementEyebrow')}
        title={t('admin.customers.detailTitle')}
        onBackPress={handlers.onBack}
        rightSlot={statusBadge}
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
          {isLoadingDetail ? (
            <AdminCustomerDetailSkeleton />
          ) : isDetailError || !customer ? (
            <ErrorState
              error={detailError}
              title={detailError ? t('admin.errors.loadFailed') : t('admin.errors.notFound')}
              retryLabel={detailError ? t('admin.common.retry') : t('common.back')}
              onRetry={detailError ? handlers.onRetryDetail : handlers.onBack}
            />
          ) : (
            <>
              <AppCard variant="surface" padding="lg" bordered style={{ gap: theme.spacing.lg }}>
                <View
                  style={[
                    styles.profileRow,
                    { flexDirection: rowDirection, gap: theme.spacing.md },
                  ]}
                >
                  <AppAvatar source={customer.profileImg} name={customer.name} size="md" bordered />
                  <View style={[styles.profileInfo, { gap: theme.spacing.xxs }]}>
                    <AppText variant="subheading" color="textPrimary" numberOfLines={2}>
                      {customer.name}
                    </AppText>
                    <AppText
                      variant="bodySmall"
                      color="textSecondary"
                      numberOfLines={1}
                      style={styles.ltrText}
                    >
                      {customer.email}
                    </AppText>
                    <AppText
                      variant="bodySmall"
                      color={phoneText ? 'textSecondary' : 'textMuted'}
                      tabularNums={Boolean(phoneText)}
                      numberOfLines={1}
                      style={phoneText ? styles.ltrText : undefined}
                    >
                      {phoneText ?? t('admin.customers.card.noPhone')}
                    </AppText>
                    <View
                      style={[
                        styles.metaRow,
                        {
                          flexDirection: rowDirection,
                          gap: theme.spacing.sm,
                          marginTop: theme.spacing.xs,
                        },
                      ]}
                    >
                      <AppBadge
                        label={t(ADMIN_CUSTOMER_ROLE_LABEL_KEYS[customer.role])}
                        tone={ADMIN_CUSTOMER_ROLE_BADGE_TONES[customer.role]}
                        size="sm"
                        shape="pill"
                      />
                      <AppText variant="caption" color="textMuted" tabularNums numberOfLines={1}>
                        {t('admin.customers.card.joinedOn', { date: formattedJoinedDate })}
                      </AppText>
                    </View>
                  </View>
                </View>

                <View
                  style={[styles.kpiRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}
                >
                  <View style={styles.flexOne}>
                    <AdminStatCard
                      label={t('admin.customers.detail.addressesCountLabel')}
                      value={customer.addresses.length}
                      icon={MapPin}
                    />
                  </View>
                  <View style={styles.flexOne}>
                    <AdminStatCard
                      label={t('admin.customers.detail.wishlistCountLabel')}
                      value={customer.wishList.length}
                      icon={Heart}
                    />
                  </View>
                </View>
              </AppCard>

              <AppCard variant="surface" padding="lg" bordered style={{ gap: theme.spacing.md }}>
                <AppText variant="sectionTitle" color="textPrimary">
                  {t('admin.customers.detail.addressesTitle', {
                    count: customer.addresses.length,
                  })}
                </AppText>

                {customer.addresses.length === 0 ? (
                  <AppText variant="bodySmall" color="textMuted">
                    {t('admin.customers.detail.noAddresses')}
                  </AppText>
                ) : (
                  <View style={{ gap: theme.spacing.sm }}>
                    {customer.addresses.map((address, index) => (
                      <AddressCard
                        key={address._id || `${address.alias}-${index}`}
                        mode="snapshot"
                        label={address.alias}
                        phone={address.phone}
                        addressLine={formatAddressLine(address)}
                      />
                    ))}
                  </View>
                )}
              </AppCard>

              <AppCard variant="surface" padding="lg" bordered style={{ gap: theme.spacing.md }}>
                <AppText variant="sectionTitle" color="textPrimary">
                  {t('admin.customers.detail.editProfileSection')}
                </AppText>

                {serverError ? (
                  <InlineBanner
                    tone="danger"
                    message={serverError}
                    onDismiss={handlers.clearServerError}
                  />
                ) : null}

                <View style={{ gap: theme.spacing.md }}>
                  <Controller
                    control={control}
                    name="name"
                    render={({ field: { onChange, onBlur, value }, fieldState }) => (
                      <AppInput
                        label={t('admin.customers.detail.nameLabel')}
                        labelColor="textPrimary"
                        required
                        placeholder={t('admin.customers.detail.namePlaceholder')}
                        value={value}
                        onChangeText={(text) => {
                          handlers.clearServerError();
                          onChange(text);
                        }}
                        onBlur={onBlur}
                        autoCapitalize="words"
                        returnKeyType="next"
                        blurOnSubmit={false}
                        onSubmitEditing={() => emailInputRef.current?.focus()}
                        editable={!isAnyPending}
                        error={translateAdminValidationMessage(fieldState.error?.message, t)}
                      />
                    )}
                  />

                  <Controller
                    control={control}
                    name="email"
                    render={({ field: { onChange, onBlur, value }, fieldState }) => (
                      <AppInput
                        ref={emailInputRef}
                        label={t('admin.customers.detail.emailLabel')}
                        labelColor="textPrimary"
                        required
                        forceLTR
                        placeholder={t('admin.customers.detail.emailPlaceholder')}
                        value={value}
                        onChangeText={(text) => {
                          handlers.clearServerError();
                          onChange(text);
                        }}
                        onBlur={onBlur}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                        returnKeyType="next"
                        blurOnSubmit={false}
                        onSubmitEditing={() => phoneInputRef.current?.focus()}
                        editable={!isAnyPending}
                        error={translateAdminValidationMessage(fieldState.error?.message, t)}
                      />
                    )}
                  />

                  <Controller
                    control={control}
                    name="phone"
                    render={({ field: { onChange, onBlur, value }, fieldState }) => (
                      <AppInput
                        ref={phoneInputRef}
                        label={t('admin.customers.detail.phoneLabel')}
                        labelColor="textPrimary"
                        forceLTR
                        placeholder={t('admin.customers.detail.phonePlaceholder')}
                        value={value}
                        onChangeText={(text) => {
                          handlers.clearServerError();
                          onChange(text);
                        }}
                        onBlur={onBlur}
                        keyboardType="phone-pad"
                        autoCorrect={false}
                        returnKeyType="done"
                        onSubmitEditing={handlers.onSubmitProfile}
                        editable={!isAnyPending}
                        error={translateAdminValidationMessage(fieldState.error?.message, t)}
                      />
                    )}
                  />
                </View>

                <AppButton
                  label={
                    isUpdatingProfile
                      ? t('admin.customers.actions.savingProfile')
                      : t('admin.customers.actions.saveProfile')
                  }
                  variant="primary"
                  size="md"
                  fullWidth
                  loading={isUpdatingProfile}
                  disabled={!isDirty || isAnyPending}
                  onPress={handlers.onSubmitProfile}
                />
              </AppCard>

              <AppCard variant="surface" padding="lg" bordered style={{ gap: theme.spacing.md }}>
                <AppText variant="sectionTitle" color="textPrimary">
                  {t('admin.customers.detail.roleSection')}
                </AppText>

                {isSelf ? (
                  <InlineBanner tone="info" message={t('admin.customers.detail.ownRoleLocked')} />
                ) : null}

                <AdminSelectField
                  label={t('admin.customers.detail.roleLabel')}
                  sheetTitle={t('admin.customers.detail.roleLabel')}
                  helperText={t('admin.customers.detail.roleHelper')}
                  value={selectedRole}
                  options={roleOptions}
                  searchable={false}
                  disabled={isSelf || isAnyPending}
                  onChange={handlers.onRoleSelect}
                />

                <AppButton
                  label={
                    isUpdatingRole
                      ? t('admin.customers.actions.updatingRole')
                      : t('admin.customers.actions.updateRole')
                  }
                  variant="secondary"
                  size="md"
                  fullWidth
                  loading={isUpdatingRole}
                  disabled={!canSubmitRole}
                  onPress={handlers.onRequestRoleUpdate}
                />
              </AppCard>

              <AppCard
                variant="surface"
                padding="lg"
                bordered
                style={{
                  gap: theme.spacing.md,
                  borderColor: theme.colors.errorBorder,
                }}
              >
                <View
                  style={[
                    styles.dangerHeader,
                    { flexDirection: rowDirection, gap: theme.spacing.sm },
                  ]}
                >
                  <ShieldAlert
                    size={theme.sizing.iconSize.md}
                    color={theme.colors.errorForeground}
                  />
                  <AppText variant="sectionTitle" color="errorForeground">
                    {t('admin.customers.detail.dangerZone')}
                  </AppText>
                </View>

                <AppText variant="bodySmall" color="textSecondary">
                  {t('admin.customers.detail.deleteAccountHint')}
                </AppText>

                {isSelf ? (
                  <InlineBanner
                    tone="warning"
                    message={t('admin.customers.detail.ownAccountDeleteLocked')}
                  />
                ) : null}

                <AppButton
                  label={
                    isDeleting
                      ? t('admin.customers.actions.deletingAccount')
                      : t('admin.customers.actions.deleteAccount')
                  }
                  variant="destructive"
                  size="md"
                  fullWidth
                  loading={isDeleting}
                  disabled={isSelf || isAnyPending}
                  onPress={handlers.onRequestDelete}
                />
              </AppCard>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <ConfirmationDialog
        visible={isRoleConfirmVisible && Boolean(customer)}
        tone="default"
        title={t('admin.customers.confirm.roleTitle')}
        description={
          customer
            ? t('admin.customers.confirm.roleMessage', {
                name: customer.name,
                role: t(ADMIN_CUSTOMER_ROLE_LABEL_KEYS[selectedRole]),
              })
            : undefined
        }
        cancelLabel={t('admin.common.cancel')}
        confirmLabel={
          isUpdatingRole
            ? t('admin.customers.actions.updatingRole')
            : t('admin.customers.confirm.roleConfirm')
        }
        loading={isUpdatingRole}
        onCancel={handlers.onCancelRoleUpdate}
        onConfirm={handlers.onConfirmRoleUpdate}
      />

      <ConfirmationDialog
        visible={isDeleteConfirmVisible && Boolean(customer)}
        tone="danger"
        title={t('admin.customers.confirm.deleteTitle')}
        description={
          customer ? t('admin.customers.confirm.deleteMessage', { name: customer.name }) : undefined
        }
        cancelLabel={t('admin.common.cancel')}
        confirmLabel={
          isDeleting
            ? t('admin.customers.actions.deletingAccount')
            : t('admin.customers.confirm.deleteConfirm')
        }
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
  flexOne: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  profileRow: {
    alignItems: 'center',
    width: '100%',
  },
  profileInfo: {
    flex: 1,
    minWidth: 0,
  },
  metaRow: {
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  kpiRow: {
    width: '100%',
  },
  dangerHeader: {
    alignItems: 'center',
  },
  ltrText: {
    writingDirection: 'ltr',
  },
});
