import { RotateCcw } from 'lucide-react-native';
import React from 'react';
import { Controller } from 'react-hook-form';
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
import { ErrorState } from '@/components/feedback/ErrorState';
import { InlineBanner } from '@/components/feedback/InlineBanner';
import { AppInput } from '@/components/forms/AppInput';
import { AppTextArea } from '@/components/forms/AppTextArea';
import { StickyActionBar } from '@/components/layout/StickyActionBar';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { AdminHeader, translateAdminValidationMessage } from '@/features/admin/shared';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { useAdminStoreSettingsScreen } from '../hooks';
import { AdminStoreSettingsSkeleton } from './AdminStoreSettingsSkeleton';

export function AdminStoreSettingsScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const {
    control,
    isLoading,
    isError,
    error,
    isRefreshing,
    isDirty,
    isSaving,
    isResetting,
    isBusy,
    isResetDialogVisible,
    serverError,
    refs,
    handlers,
  } = useAdminStoreSettingsScreen();

  return (
    <ScreenContainer
      scroll={false}
      padded={false}
      backgroundVariant="primary"
      edges={['bottom', 'left', 'right']}
    >
      <AdminHeader
        variant="subpage"
        title={t('admin.settings.store.title')}
        onBackPress={handlers.onBack}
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
              tintColor={theme.colors.accentText}
              colors={[theme.colors.accent]}
            />
          }
        >
          {isLoading ? (
            <AdminStoreSettingsSkeleton />
          ) : isError ? (
            <ErrorState
              error={error}
              title={t('admin.errors.loadFailed')}
              retryLabel={t('admin.common.retry')}
              onRetry={handlers.onRetry}
            />
          ) : (
            <>
              <InlineBanner tone="info" message={t('admin.settings.store.scopeBanner')} />

              {serverError ? (
                <InlineBanner
                  tone="danger"
                  message={serverError}
                  onDismiss={handlers.clearServerError}
                />
              ) : null}

              <AppCard variant="surface" padding="lg" bordered>
                <View style={{ gap: theme.spacing.formGap }}>
                  <Controller
                    control={control}
                    name="email"
                    render={({ field: { onChange, onBlur, value }, fieldState }) => (
                      <AppInput
                        label={t('admin.settings.store.fields.email')}
                        labelColor="textPrimary"
                        required
                        forceLTR
                        placeholder={t('admin.settings.store.fields.emailPlaceholder')}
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
                        submitBehavior="submit"
                        onSubmitEditing={handlers.onFocusPhone}
                        editable={!isBusy}
                        error={translateAdminValidationMessage(fieldState.error?.message, t)}
                      />
                    )}
                  />

                  <Controller
                    control={control}
                    name="phone"
                    render={({ field: { onChange, onBlur, value }, fieldState }) => (
                      <AppInput
                        ref={refs.phoneRef}
                        label={t('admin.settings.store.fields.phone')}
                        labelColor="textPrimary"
                        required
                        forceLTR
                        placeholder={t('admin.settings.store.fields.phonePlaceholder')}
                        value={value}
                        onChangeText={(text) => {
                          handlers.clearServerError();
                          onChange(text);
                        }}
                        onBlur={onBlur}
                        keyboardType="phone-pad"
                        returnKeyType="next"
                        submitBehavior="submit"
                        onSubmitEditing={handlers.onFocusAddress}
                        editable={!isBusy}
                        error={translateAdminValidationMessage(fieldState.error?.message, t)}
                      />
                    )}
                  />

                  <Controller
                    control={control}
                    name="address"
                    render={({ field: { onChange, onBlur, value }, fieldState }) => (
                      <AppTextArea
                        ref={refs.addressRef}
                        label={t('admin.settings.store.fields.address')}
                        required
                        placeholder={t('admin.settings.store.fields.addressPlaceholder')}
                        value={value}
                        onChangeText={(text) => {
                          handlers.clearServerError();
                          onChange(text);
                        }}
                        onBlur={onBlur}
                        editable={!isBusy}
                        showCounter={false}
                        error={translateAdminValidationMessage(fieldState.error?.message, t)}
                      />
                    )}
                  />

                  <Controller
                    control={control}
                    name="storeDays"
                    render={({ field: { onChange, onBlur, value }, fieldState }) => (
                      <AppInput
                        ref={refs.storeDaysRef}
                        label={t('admin.settings.store.fields.storeDays')}
                        labelColor="textPrimary"
                        required
                        placeholder={t('admin.settings.store.fields.storeDaysPlaceholder')}
                        value={value}
                        onChangeText={(text) => {
                          handlers.clearServerError();
                          onChange(text);
                        }}
                        onBlur={onBlur}
                        returnKeyType="next"
                        submitBehavior="submit"
                        onSubmitEditing={handlers.onFocusWorkingHours}
                        editable={!isBusy}
                        error={translateAdminValidationMessage(fieldState.error?.message, t)}
                      />
                    )}
                  />

                  <Controller
                    control={control}
                    name="workingHours"
                    render={({ field: { onChange, onBlur, value }, fieldState }) => (
                      <AppInput
                        ref={refs.workingHoursRef}
                        label={t('admin.settings.store.fields.workingHours')}
                        labelColor="textPrimary"
                        required
                        forceLTR
                        placeholder={t('admin.settings.store.fields.workingHoursPlaceholder')}
                        value={value}
                        onChangeText={(text) => {
                          handlers.clearServerError();
                          onChange(text);
                        }}
                        onBlur={onBlur}
                        returnKeyType="done"
                        onSubmitEditing={handlers.onSubmit}
                        editable={!isBusy}
                        error={translateAdminValidationMessage(fieldState.error?.message, t)}
                      />
                    )}
                  />
                </View>
              </AppCard>

              <AppCard
                variant="surface"
                padding="lg"
                bordered
                style={{ borderColor: theme.colors.errorBorder }}
              >
                <View style={{ gap: theme.spacing.md }}>
                  <View style={{ gap: theme.spacing.xs }}>
                    <AppText variant="title" color="errorForeground">
                      {t('admin.settings.store.dangerZoneTitle')}
                    </AppText>
                    <AppText variant="bodySmall" color="textSecondary">
                      {t('admin.settings.store.dangerZoneDescription')}
                    </AppText>
                  </View>

                  <AppButton
                    label={
                      isResetting
                        ? t('admin.settings.store.resettingButton')
                        : t('admin.settings.store.resetButton')
                    }
                    variant="destructive"
                    size="md"
                    fullWidth
                    loading={isResetting}
                    disabled={isBusy}
                    startIcon={
                      <RotateCcw
                        size={theme.sizing.iconSize.sm}
                        color={theme.colors.errorForeground}
                      />
                    }
                    onPress={handlers.onOpenResetDialog}
                  />
                </View>
              </AppCard>
            </>
          )}
        </ScrollView>

        {!isLoading && !isError ? (
          <StickyActionBar includeSafeAreaBottom={false}>
            <AppButton
              label={
                isSaving
                  ? t('admin.settings.store.savingButton')
                  : t('admin.settings.store.saveButton')
              }
              variant="primary"
              size="lg"
              fullWidth
              loading={isSaving}
              disabled={!isDirty || isBusy}
              onPress={handlers.onSubmit}
            />
          </StickyActionBar>
        ) : null}
      </KeyboardAvoidingView>

      <ConfirmationDialog
        visible={isResetDialogVisible}
        tone="danger"
        title={t('admin.settings.store.resetConfirmTitle')}
        description={t('admin.settings.store.resetConfirmMessage')}
        confirmLabel={t('admin.settings.store.resetButton')}
        cancelLabel={t('admin.common.cancel')}
        loading={isResetting}
        onConfirm={handlers.onConfirmReset}
        onCancel={handlers.onCancelResetDialog}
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
