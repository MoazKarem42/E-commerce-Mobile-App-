import { Camera, ImageIcon, Trash2 } from 'lucide-react-native';
import React from 'react';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';

import { AppBottomSheet } from '@/components/feedback/AppBottomSheet';
import { ErrorState } from '@/components/feedback/ErrorState';
import { InlineBanner } from '@/components/feedback/InlineBanner';
import { ListRowSkeleton } from '@/components/feedback/Skeleton';
import { AppInput } from '@/components/forms/AppInput';
import { PhoneInput } from '@/components/forms/PhoneInput';
import { ListRow } from '@/components/layout/ListRow';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { AppAvatar } from '@/components/ui/AppAvatar';
import { AppButton } from '@/components/ui/AppButton';
import { AppDivider } from '@/components/ui/AppDivider';
import { AppSurface } from '@/components/ui/AppSurface';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { useEditProfileForm } from '../hooks/useEditProfileForm';
import { translateProfileValidationMessage } from '../schemas';

export function EditProfileScreen() {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();
  const { t } = useTranslation();
  const form = useEditProfileForm();

  return (
    <ScreenContainer
      scroll={false}
      padded={false}
      backgroundVariant="primary"
      edges={['top', 'bottom', 'left', 'right']}
    >
      <ScreenHeader
        variant="stack"
        showBack
        title={t('profile.edit.title')}
        onBackPress={form.handlers.handleBack}
      />

      {form.isLoadingUser ? (
        <View
          style={{
            paddingHorizontal: theme.spacing.screenPadding,
            paddingTop: theme.spacing.lg,
            gap: theme.spacing.md,
          }}
        >
          <AppSurface variant="card" padding="sm">
            <ListRowSkeleton showAvatar showTrailing />
          </AppSurface>
          <AppSurface variant="card" padding="sm">
            <ListRowSkeleton showAvatar={false} showTrailing={false} />
          </AppSurface>
        </View>
      ) : form.isLoadError ? (
        <View
          style={{
            paddingHorizontal: theme.spacing.screenPadding,
            paddingTop: theme.spacing.lg,
          }}
        >
          <ErrorState error={form.loadError} onRetry={form.handlers.handleRetryLoad} />
        </View>
      ) : (
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView
            style={styles.flex}
            contentContainerStyle={[
              styles.content,
              {
                paddingHorizontal: theme.spacing.screenPadding,
                paddingTop: theme.spacing.lg,
                paddingBottom: theme.spacing.xxxl,
                gap: theme.spacing.lg,
              },
            ]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {form.serverError ? (
              <InlineBanner
                tone="danger"
                message={form.serverError}
                onDismiss={form.handlers.clearServerError}
              />
            ) : null}

            <AppSurface variant="card" padding="lg">
              <View
                style={[
                  styles.avatarRow,
                  {
                    flexDirection: rowDirection,
                    gap: theme.spacing.lg,
                  },
                ]}
              >
                <AppAvatar source={form.avatarUri} name={form.userName} size="lg" bordered />
                <View style={[styles.avatarMeta, { gap: theme.spacing.sm }]}>
                  <View style={{ gap: theme.spacing.xxs }}>
                    <AppText variant="title" color="textPrimary">
                      {t('profile.edit.photoTitle')}
                    </AppText>
                    <AppText variant="caption" color="textMuted">
                      {t('profile.edit.optional')}
                    </AppText>
                  </View>
                  <View style={styles.uploadButtonWrap}>
                    <AppButton
                      label={t('profile.edit.uploadPhoto')}
                      variant="secondary"
                      size="sm"
                      disabled={form.isPending}
                      onPress={form.handlers.handleOpenPhotoSheet}
                    />
                  </View>
                </View>
              </View>
            </AppSurface>

            <View style={{ gap: theme.spacing.formGap }}>
              <Controller
                control={form.control}
                name="name"
                render={({ field: { onChange, onBlur, value }, fieldState }) => (
                  <AppInput
                    label={t('profile.edit.fullName')}
                    placeholder={t('profile.edit.fullNamePlaceholder')}
                    helperText={t('profile.edit.fullNameHelper')}
                    value={value}
                    onChangeText={(text) => {
                      form.handlers.clearServerError();
                      onChange(text);
                    }}
                    onBlur={onBlur}
                    autoCapitalize="words"
                    autoComplete="name"
                    textContentType="name"
                    returnKeyType="next"
                    onSubmitEditing={() => form.refs.phoneRef.current?.focus()}
                    editable={!form.isPending}
                    error={translateProfileValidationMessage(fieldState.error?.message, t)}
                  />
                )}
              />

              <Controller
                control={form.control}
                name="phone"
                render={({ field: { onChange, onBlur, value }, fieldState }) => (
                  <PhoneInput
                    ref={form.refs.phoneRef}
                    label={t('profile.edit.phone')}
                    placeholder={t('profile.edit.phonePlaceholder')}
                    helperText={t('profile.edit.phoneHelper')}
                    value={value}
                    onChangeText={(text) => {
                      form.handlers.clearServerError();
                      onChange(text);
                    }}
                    onBlur={onBlur}
                    returnKeyType="done"
                    onSubmitEditing={form.handlers.submitForm}
                    editable={!form.isPending}
                    error={translateProfileValidationMessage(fieldState.error?.message, t)}
                  />
                )}
              />

              <AppInput
                label={t('profile.edit.email')}
                value={form.userEmail}
                helperText={t('profile.edit.emailReadOnlyHelper')}
                readOnly
                showReadOnlyLock
                forceLTR
              />
            </View>

            <View style={{ gap: theme.spacing.sm, paddingTop: theme.spacing.sm }}>
              <AppButton
                label={t('profile.edit.saveChanges')}
                variant="primary"
                size="lg"
                fullWidth
                loading={form.isPending}
                onPress={form.handlers.submitForm}
              />
              <AppButton
                label={t('profile.edit.cancel')}
                variant="ghost"
                size="md"
                fullWidth
                disabled={form.isPending}
                onPress={form.handlers.handleBack}
              />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      )}

      <AppBottomSheet
        visible={form.isPhotoSheetVisible}
        onClose={form.handlers.handleClosePhotoSheet}
        title={t('profile.edit.photoTitle')}
        scrollable={false}
      >
        <View style={{ gap: theme.spacing.xs }}>
          <ListRow
            leadingIcon={ImageIcon}
            title={t('profile.edit.chooseLibrary')}
            onPress={form.handlers.handlePickFromLibrary}
          />
          <AppDivider />
          <ListRow
            leadingIcon={Camera}
            title={t('profile.edit.takePhoto')}
            onPress={form.handlers.handleCaptureFromCamera}
          />
          {form.hasSelectedAvatar ? (
            <>
              <AppDivider />
              <ListRow
                leadingIcon={Trash2}
                title={t('profile.edit.removePhoto')}
                destructive
                showChevron={false}
                onPress={form.handlers.handleRemoveSelectedPhoto}
              />
            </>
          ) : null}
        </View>
      </AppBottomSheet>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
  },
  avatarRow: {
    alignItems: 'center',
  },
  avatarMeta: {
    flex: 1,
    alignItems: 'flex-start',
  },
  uploadButtonWrap: {
    alignSelf: 'flex-start',
  },
});
