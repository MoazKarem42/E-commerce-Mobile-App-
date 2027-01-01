import React from 'react';
import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ErrorState } from '@/components/feedback/ErrorState';
import { InlineBanner } from '@/components/feedback/InlineBanner';
import { AppInput } from '@/components/forms/AppInput';
import { AppTextArea } from '@/components/forms/AppTextArea';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import {
  AdminHeader,
  AdminImagePicker,
  AdminSelectField,
  translateAdminValidationMessage,
} from '@/features/admin/shared';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { ADMIN_PRODUCTS_DEFAULTS } from '../constants';
import { useAdminProductForm } from '../hooks';
import { AdminColorChipsInput } from './AdminColorChipsInput';
import { AdminProductFormSkeleton } from './AdminProductFormSkeleton';

export function AdminProductFormScreen() {
  const { theme } = useAppTheme();
  const { direction } = useDirection();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  const {
    isEdit,
    control,
    isLoadingDetail,
    isDetailError,
    detailErrorMessage,
    isSubmitting,
    serverError,
    coverImage,
    galleryImages,
    selectedCategoryId,
    selectedColors,
    categoryOptions,
    subCategoryOptions,
    brandOptions,
    isCategoriesLoading,
    isSubCategoriesLoading,
    isBrandsLoading,
    hasNoSubCategoriesForCategory,
    refs,
    handlers,
  } = useAdminProductForm();

  const subCategoryHelperText = !selectedCategoryId
    ? t('admin.products.fields.subCategorySelectCategoryFirst')
    : hasNoSubCategoriesForCategory
      ? t('admin.products.fields.subCategoryEmptyForCategory')
      : undefined;

  const stickyFooter =
    !isLoadingDetail && !isDetailError ? (
      <View
        style={[
          styles.footer,
          {
            backgroundColor: theme.colors.surface,
            borderTopColor: theme.colors.border,
            borderTopWidth: theme.sizing.borderWidth,
            paddingHorizontal: theme.spacing.screenPadding,
            paddingTop: theme.spacing.md,
            paddingBottom: Math.max(insets.bottom, theme.spacing.md),
            gap: theme.spacing.sm,
          },
        ]}
      >
        <View style={styles.footerItem}>
          <AppButton
            label={t('admin.common.cancel')}
            variant="secondary"
            size="lg"
            disabled={isSubmitting}
            onPress={handlers.onBack}
            fullWidth
          />
        </View>
        <View style={styles.footerItem}>
          <AppButton
            label={isSubmitting ? t('admin.common.saving') : t('admin.common.save')}
            variant="primary"
            size="lg"
            loading={isSubmitting}
            onPress={handlers.submitForm}
            fullWidth
          />
        </View>
      </View>
    ) : undefined;

  return (
    <View
      style={[
        styles.root,
        {
          backgroundColor: theme.colors.backgroundSecondary,
          direction,
        },
      ]}
    >
      <AdminHeader
        variant="subpage"
        title={isEdit ? t('admin.products.editTitle') : t('admin.products.createTitle')}
        onBackPress={handlers.onBack}
      />

      <ScreenContainer
        scroll
        keyboardAvoiding
        edges={['left', 'right']}
        stickyFooter={stickyFooter}
      >
        {isLoadingDetail ? (
          <AdminProductFormSkeleton />
        ) : isDetailError ? (
          <ErrorState
            title={t('admin.errors.loadFailed')}
            description={detailErrorMessage}
            onRetry={handlers.onRetryDetail}
            retryLabel={t('admin.common.retry')}
          />
        ) : (
          <View style={{ gap: theme.spacing.lg }}>
            {serverError ? <InlineBanner tone="danger" message={serverError} /> : null}

            <AppCard padding="lg" style={{ gap: theme.spacing.md }}>
              <AppText variant="subheading" color="textPrimary">
                {t('admin.products.sections.images')}
              </AppText>

              <AdminImagePicker
                mode="single"
                label={t('admin.products.fields.coverImage')}
                hint={t('admin.products.fields.coverImageHint')}
                value={coverImage}
                onChange={handlers.onChangeCoverImage}
                disabled={isSubmitting}
                allowsEditing
                aspect={[1, 1]}
              />

              <AdminImagePicker
                mode="multiple"
                label={t('admin.products.fields.gallery')}
                values={galleryImages}
                maxFiles={ADMIN_PRODUCTS_DEFAULTS.MAX_GALLERY_IMAGES}
                warningText={isEdit ? t('admin.common.galleryReplaceWarning') : undefined}
                onChange={handlers.onChangeGalleryImages}
                disabled={isSubmitting}
              />
            </AppCard>

            <AppCard padding="lg" style={{ gap: theme.spacing.md }}>
              <AppText variant="subheading" color="textPrimary">
                {t('admin.products.sections.basic')}
              </AppText>

              <Controller
                control={control}
                name="title"
                render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
                  <AppInput
                    label={t('admin.products.fields.title')}
                    placeholder={t('admin.products.fields.titlePlaceholder')}
                    required
                    value={value}
                    onChangeText={(text) => {
                      handlers.clearServerError();
                      onChange(text);
                    }}
                    onBlur={onBlur}
                    maxLength={ADMIN_PRODUCTS_DEFAULTS.TITLE_MAX_LENGTH}
                    editable={!isSubmitting}
                    returnKeyType="next"
                    onSubmitEditing={() => refs.descriptionRef.current?.focus()}
                    error={translateAdminValidationMessage(error?.message, t)}
                  />
                )}
              />

              <Controller
                control={control}
                name="description"
                render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
                  <AppTextArea
                    ref={refs.descriptionRef}
                    label={t('admin.products.fields.description')}
                    placeholder={t('admin.products.fields.descriptionPlaceholder')}
                    value={value ?? ''}
                    onChangeText={(text) => {
                      handlers.clearServerError();
                      onChange(text);
                    }}
                    onBlur={onBlur}
                    editable={!isSubmitting}
                    error={translateAdminValidationMessage(error?.message, t)}
                  />
                )}
              />
            </AppCard>

            <AppCard padding="lg" style={{ gap: theme.spacing.md }}>
              <AppText variant="subheading" color="textPrimary">
                {t('admin.products.sections.pricing')}
              </AppText>

              <View style={[styles.twoColRow, { gap: theme.spacing.sm }]}>
                <View style={styles.col}>
                  <Controller
                    control={control}
                    name="price"
                    render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
                      <AppInput
                        ref={refs.priceRef}
                        label={t('admin.products.fields.price')}
                        placeholder={t('admin.products.fields.pricePlaceholder')}
                        required
                        value={value}
                        onChangeText={(text) => {
                          handlers.clearServerError();
                          onChange(text);
                        }}
                        onBlur={onBlur}
                        keyboardType="decimal-pad"
                        forceLTR
                        editable={!isSubmitting}
                        returnKeyType="next"
                        onSubmitEditing={() => refs.discountRef.current?.focus()}
                        error={translateAdminValidationMessage(error?.message, t)}
                      />
                    )}
                  />
                </View>

                <View style={styles.col}>
                  <Controller
                    control={control}
                    name="priceAfterDiscount"
                    render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
                      <AppInput
                        ref={refs.discountRef}
                        label={t('admin.products.fields.priceAfterDiscount')}
                        placeholder={t('admin.products.fields.priceAfterDiscountPlaceholder')}
                        value={value ?? ''}
                        onChangeText={(text) => {
                          handlers.clearServerError();
                          onChange(text);
                        }}
                        onBlur={onBlur}
                        keyboardType="decimal-pad"
                        forceLTR
                        editable={!isSubmitting}
                        returnKeyType="next"
                        onSubmitEditing={() => refs.quantityRef.current?.focus()}
                        error={translateAdminValidationMessage(error?.message, t)}
                      />
                    )}
                  />
                </View>
              </View>

              <Controller
                control={control}
                name="quantity"
                render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
                  <AppInput
                    ref={refs.quantityRef}
                    label={t('admin.products.fields.quantity')}
                    placeholder={t('admin.products.fields.quantityPlaceholder')}
                    required
                    value={value}
                    onChangeText={(text) => {
                      handlers.clearServerError();
                      onChange(text);
                    }}
                    onBlur={onBlur}
                    keyboardType="number-pad"
                    forceLTR
                    editable={!isSubmitting}
                    returnKeyType="done"
                    error={translateAdminValidationMessage(error?.message, t)}
                  />
                )}
              />
            </AppCard>

            <AppCard padding="lg" style={{ gap: theme.spacing.md }}>
              <AppText variant="subheading" color="textPrimary">
                {t('admin.products.sections.classification')}
              </AppText>

              <Controller
                control={control}
                name="category"
                render={({ field: { value }, fieldState: { error } }) => (
                  <AdminSelectField
                    label={t('admin.products.fields.category')}
                    placeholder={t('admin.products.fields.categoryPlaceholder')}
                    required
                    value={value}
                    options={categoryOptions}
                    loading={isCategoriesLoading}
                    disabled={isSubmitting}
                    onChange={handlers.onSelectCategory}
                    error={translateAdminValidationMessage(error?.message, t)}
                  />
                )}
              />

              <Controller
                control={control}
                name="subCategory"
                render={({ field: { value }, fieldState: { error } }) => (
                  <AdminSelectField
                    label={t('admin.products.fields.subCategory')}
                    placeholder={t('admin.products.fields.subCategoryPlaceholder')}
                    required
                    value={value}
                    options={subCategoryOptions}
                    loading={isSubCategoriesLoading}
                    disabled={isSubmitting || !selectedCategoryId}
                    helperText={subCategoryHelperText}
                    emptyLabel={t('admin.products.fields.subCategoryEmptyForCategory')}
                    onChange={handlers.onSelectSubCategory}
                    error={translateAdminValidationMessage(error?.message, t)}
                  />
                )}
              />

              <Controller
                control={control}
                name="brand"
                render={({ field: { value }, fieldState: { error } }) => (
                  <AdminSelectField
                    label={t('admin.products.fields.brand')}
                    placeholder={t('admin.products.fields.brandPlaceholder')}
                    required
                    value={value}
                    options={brandOptions}
                    loading={isBrandsLoading}
                    disabled={isSubmitting}
                    onChange={handlers.onSelectBrand}
                    error={translateAdminValidationMessage(error?.message, t)}
                  />
                )}
              />

              <Controller
                control={control}
                name="availableColors"
                render={({ fieldState: { error } }) => (
                  <AdminColorChipsInput
                    colors={selectedColors}
                    onAddColor={handlers.onAddColor}
                    onRemoveColor={handlers.onRemoveColor}
                    onTogglePresetColor={handlers.onTogglePresetColor}
                    disabled={isSubmitting}
                    error={translateAdminValidationMessage(error?.message, t)}
                  />
                )}
              />
            </AppCard>
          </View>
        )}
      </ScreenContainer>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  twoColRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  col: {
    flex: 1,
    minWidth: 0,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerItem: {
    flex: 1,
  },
});
