import React from 'react';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';

import { InlineBanner } from '@/components/feedback/InlineBanner';
import { AppInput } from '@/components/forms/AppInput';
import { AppTextArea } from '@/components/forms/AppTextArea';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { AppButton } from '@/components/ui/AppButton';
import { AppSurface } from '@/components/ui/AppSurface';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { CONTACT_LIMITS } from '../constants';
import { useContactSupportScreen } from '../hooks/useContactSupportScreen';
import { translateContactValidationMessage } from '../schemas';
import { StoreInfoCard } from './StoreInfoCard';

export function ContactSupportScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const {
    control,
    settings,
    isSettingsLoading,
    isSettingsError,
    settingsError,
    isSubmitting,
    serverError,
    submittedMessage,
    refs,
    handlers,
  } = useContactSupportScreen();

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
        title={t('content.contact.title')}
        onBackPress={handlers.handleBack}
      />

      <KeyboardAvoidingView
        style={styles.flexOne}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.flexOne}
          contentContainerStyle={[
            styles.scrollContent,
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
          <AppText variant="body" color="textSecondary">
            {t('content.contact.subtitle')}
          </AppText>

          <StoreInfoCard
            title={t('content.contact.storeInfoTitle')}
            settings={settings}
            isLoading={isSettingsLoading}
            isError={isSettingsError}
            error={settingsError}
            onRetry={handlers.handleRetrySettings}
            onEmailPress={handlers.handleEmailPress}
            onPhonePress={handlers.handlePhonePress}
          />

          <AppSurface variant="card" radius="card" padding="lg">
            <View style={{ gap: theme.spacing.formGap }}>
              <View style={{ gap: theme.spacing.xs }}>
                <AppText variant="sectionTitle" color="textPrimary">
                  {t('content.contact.formTitle')}
                </AppText>
                <AppText variant="bodySmall" color="textSecondary">
                  {t('content.contact.formSubtitle')}
                </AppText>
              </View>

              {submittedMessage ? (
                <InlineBanner
                  tone="success"
                  title={t('content.contact.successTitle')}
                  message={submittedMessage}
                  trailingText={t('content.contact.sendAnother')}
                  onPress={handlers.handleSendAnother}
                />
              ) : null}

              {serverError ? (
                <InlineBanner
                  tone="danger"
                  message={serverError}
                  onDismiss={handlers.clearServerError}
                />
              ) : null}

              <Controller
                control={control}
                name="name"
                render={({ field: { onChange, onBlur, value }, fieldState }) => (
                  <AppInput
                    label={t('content.contact.fields.nameLabel')}
                    placeholder={t('content.contact.fields.namePlaceholder')}
                    required
                    value={value}
                    onChangeText={(text) => {
                      handlers.clearServerError();
                      onChange(text);
                    }}
                    onBlur={onBlur}
                    autoCapitalize="words"
                    autoComplete="name"
                    textContentType="name"
                    returnKeyType="next"
                    onSubmitEditing={() => refs.emailRef.current?.focus()}
                    editable={!isSubmitting}
                    error={translateContactValidationMessage(fieldState.error?.message, t)}
                  />
                )}
              />

              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value }, fieldState }) => (
                  <AppInput
                    ref={refs.emailRef}
                    label={t('content.contact.fields.emailLabel')}
                    placeholder={t('content.contact.fields.emailPlaceholder')}
                    required
                    forceLTR
                    value={value}
                    onChangeText={(text) => {
                      handlers.clearServerError();
                      onChange(text);
                    }}
                    onBlur={onBlur}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="email"
                    textContentType="emailAddress"
                    returnKeyType="next"
                    onSubmitEditing={() => refs.phoneRef.current?.focus()}
                    editable={!isSubmitting}
                    error={translateContactValidationMessage(fieldState.error?.message, t)}
                  />
                )}
              />

              <Controller
                control={control}
                name="phone"
                render={({ field: { onChange, onBlur, value }, fieldState }) => (
                  <AppInput
                    ref={refs.phoneRef}
                    label={t('content.contact.fields.phoneLabel')}
                    labelAction={
                      <AppText variant="caption" color="textMuted">
                        {t('content.contact.fields.phoneOptional')}
                      </AppText>
                    }
                    placeholder={t('content.contact.fields.phonePlaceholder')}
                    forceLTR
                    value={value}
                    onChangeText={(text) => {
                      handlers.clearServerError();
                      onChange(text);
                    }}
                    onBlur={onBlur}
                    keyboardType="phone-pad"
                    autoComplete="tel"
                    textContentType="telephoneNumber"
                    returnKeyType="next"
                    onSubmitEditing={() => refs.subjectRef.current?.focus()}
                    editable={!isSubmitting}
                    error={translateContactValidationMessage(fieldState.error?.message, t)}
                  />
                )}
              />

              <Controller
                control={control}
                name="subject"
                render={({ field: { onChange, onBlur, value }, fieldState }) => (
                  <AppInput
                    ref={refs.subjectRef}
                    label={t('content.contact.fields.subjectLabel')}
                    placeholder={t('content.contact.fields.subjectPlaceholder')}
                    value={value}
                    onChangeText={(text) => {
                      handlers.clearServerError();
                      onChange(text);
                    }}
                    onBlur={onBlur}
                    maxLength={CONTACT_LIMITS.SUBJECT_MAX}
                    returnKeyType="next"
                    onSubmitEditing={() => refs.messageRef.current?.focus()}
                    editable={!isSubmitting}
                    error={translateContactValidationMessage(fieldState.error?.message, t)}
                  />
                )}
              />

              <Controller
                control={control}
                name="message"
                render={({ field: { onChange, onBlur, value }, fieldState }) => (
                  <AppTextArea
                    ref={refs.messageRef}
                    label={t('content.contact.fields.messageLabel')}
                    placeholder={t('content.contact.fields.messagePlaceholder')}
                    required
                    minHeight={CONTACT_LIMITS.TEXT_AREA_MIN_HEIGHT}
                    maxLength={CONTACT_LIMITS.MESSAGE_MAX}
                    value={value}
                    onChangeText={(text) => {
                      handlers.clearServerError();
                      onChange(text);
                    }}
                    onBlur={onBlur}
                    editable={!isSubmitting}
                    error={translateContactValidationMessage(fieldState.error?.message, t)}
                  />
                )}
              />

              <AppButton
                label={isSubmitting ? t('content.contact.submitting') : t('content.contact.submit')}
                variant="primary"
                size="lg"
                fullWidth
                loading={isSubmitting}
                onPress={handlers.submitForm}
              />
            </View>
          </AppSurface>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flexOne: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
});
