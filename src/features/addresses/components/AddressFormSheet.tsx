import React from 'react';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppBottomSheet } from '@/components/feedback/AppBottomSheet';
import { InlineBanner } from '@/components/feedback/InlineBanner';
import { AppInput } from '@/components/forms/AppInput';
import { AppTextArea } from '@/components/forms/AppTextArea';
import { PhoneInput } from '@/components/forms/PhoneInput';
import { AppButton } from '@/components/ui/AppButton';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

import { useAddressForm } from '../hooks/useAddressForm';
import { translateAddressValidationMessage } from '../schemas';
import type { AddressDto } from '../types';

const ADDRESS_SHEET_SNAP_POINTS = ['85%', '94%'];

export interface AddressFormSheetProps {
  visible: boolean;
  address: AddressDto | null;
  onClose: () => void;
  onSaved?: (saved: AddressDto) => void;
}

export function AddressFormSheet({ visible, address, onClose, onSaved }: AddressFormSheetProps) {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();
  const { t } = useTranslation();

  const { control, isEditMode, isSubmitting, serverError, refs, handlers } = useAddressForm({
    visible,
    address,
    onClose,
    onSaved,
  });

  const title = isEditMode ? t('addresses.form.editTitle') : t('addresses.form.addTitle');
  const submitLabel = isEditMode ? t('addresses.form.submitEdit') : t('addresses.form.submitAdd');

  const footer = (
    <View style={[styles.footerRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
      <View style={styles.footerItem}>
        <AppButton
          label={t('common.cancel')}
          variant="secondary"
          size="md"
          fullWidth
          disabled={isSubmitting}
          onPress={handlers.handleClose}
        />
      </View>
      <View style={styles.footerItem}>
        <AppButton
          label={submitLabel}
          variant="primary"
          size="md"
          fullWidth
          loading={isSubmitting}
          onPress={handlers.submitForm}
        />
      </View>
    </View>
  );

  return (
    <AppBottomSheet
      visible={visible}
      onClose={handlers.handleClose}
      title={title}
      snapPoints={ADDRESS_SHEET_SNAP_POINTS}
      scrollable
      footer={footer}
    >
      <View style={[styles.body, { gap: theme.spacing.formGap }]}>
        {serverError ? (
          <InlineBanner tone="danger" message={serverError} onDismiss={handlers.clearServerError} />
        ) : null}

        <Controller
          control={control}
          name="alias"
          render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
            <AppInput
              label={t('addresses.form.alias')}
              placeholder={t('addresses.form.aliasPlaceholder')}
              value={value}
              onChangeText={(text) => {
                handlers.clearServerError();
                onChange(text);
              }}
              onBlur={onBlur}
              error={translateAddressValidationMessage(error?.message, t)}
              required
              disabled={isSubmitting}
              returnKeyType="next"
              blurOnSubmit={false}
              onSubmitEditing={() => refs.cityRef.current?.focus()}
            />
          )}
        />

        <Controller
          control={control}
          name="city"
          render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
            <AppInput
              ref={refs.cityRef}
              label={t('addresses.form.city')}
              placeholder={t('addresses.form.cityPlaceholder')}
              value={value}
              onChangeText={(text) => {
                handlers.clearServerError();
                onChange(text);
              }}
              onBlur={onBlur}
              error={translateAddressValidationMessage(error?.message, t)}
              required
              disabled={isSubmitting}
              returnKeyType="next"
              blurOnSubmit={false}
              onSubmitEditing={() => refs.postalCodeRef.current?.focus()}
            />
          )}
        />

        <Controller
          control={control}
          name="postalCode"
          render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
            <AppInput
              ref={refs.postalCodeRef}
              label={t('addresses.form.postalCode')}
              placeholder={t('addresses.form.postalCodePlaceholder')}
              value={value}
              onChangeText={(text) => {
                handlers.clearServerError();
                onChange(text);
              }}
              onBlur={onBlur}
              error={translateAddressValidationMessage(error?.message, t)}
              required
              disabled={isSubmitting}
              forceLTR
              autoCapitalize="characters"
              returnKeyType="next"
              blurOnSubmit={false}
              onSubmitEditing={() => refs.detailsRef.current?.focus()}
            />
          )}
        />

        <Controller
          control={control}
          name="details"
          render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
            <AppTextArea
              ref={refs.detailsRef}
              label={t('addresses.form.details')}
              placeholder={t('addresses.form.detailsPlaceholder')}
              value={value}
              onChangeText={(text) => {
                handlers.clearServerError();
                onChange(text);
              }}
              onBlur={onBlur}
              error={translateAddressValidationMessage(error?.message, t)}
              required
              disabled={isSubmitting}
              returnKeyType="next"
              onSubmitEditing={() => refs.phoneRef.current?.focus()}
            />
          )}
        />

        <Controller
          control={control}
          name="phone"
          render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
            <PhoneInput
              ref={refs.phoneRef}
              label={t('addresses.form.phone')}
              placeholder={t('addresses.form.phonePlaceholder')}
              value={value}
              onChangeText={(text) => {
                handlers.clearServerError();
                onChange(text);
              }}
              onBlur={onBlur}
              error={translateAddressValidationMessage(error?.message, t)}
              required
              disabled={isSubmitting}
              returnKeyType="done"
              onSubmitEditing={handlers.submitForm}
            />
          )}
        />
      </View>
    </AppBottomSheet>
  );
}

const styles = StyleSheet.create({
  body: {
    width: '100%',
  },
  footerRow: {
    alignItems: 'center',
    width: '100%',
  },
  footerItem: {
    flex: 1,
  },
});
