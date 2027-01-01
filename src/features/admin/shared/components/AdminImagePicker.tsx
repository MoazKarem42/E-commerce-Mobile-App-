import { Camera, Image as ImageIcon, Upload, X } from 'lucide-react-native';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Pressable,
  ScrollView,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';

import { AppImage } from '@/components/common/AppImage';
import { AppBottomSheet } from '@/components/feedback/AppBottomSheet';
import { InlineBanner } from '@/components/feedback/InlineBanner';
import { AppField } from '@/components/forms/AppField';
import { ListRow } from '@/components/layout/ListRow';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useToast } from '@/hooks/useToast';
import { imagePickerService, type PickedImageAsset } from '@/services/media/image-picker.service';

import { DEFAULT_ADMIN_IMAGE_MIME_TYPE, type PickedAdminImage } from '../utils/admin-form-data';

const DEFAULT_MAX_FILES = 5;
const FALLBACK_FILENAME_PREFIX = 'admin-image';

export interface AdminImageValue {
  uri: string;
  file?: PickedAdminImage;
}

interface AdminImagePickerBaseProps {
  label?: string;
  required?: boolean;
  hint?: string;
  error?: string;
  warningText?: string;
  disabled?: boolean;
  allowsEditing?: boolean;
  aspect?: [number, number];
  style?: StyleProp<ViewStyle>;
}

export interface AdminSingleImagePickerProps extends AdminImagePickerBaseProps {
  mode?: 'single';
  value: AdminImageValue | null;
  onChange: (value: AdminImageValue | null) => void;
}

export interface AdminMultipleImagePickerProps extends AdminImagePickerBaseProps {
  mode: 'multiple';
  values: readonly AdminImageValue[];
  maxFiles?: number;
  onChange: (values: AdminImageValue[]) => void;
}

export type AdminImagePickerProps = AdminSingleImagePickerProps | AdminMultipleImagePickerProps;

function toPickedAdminImage(asset: PickedImageAsset, index = 0): PickedAdminImage {
  const mimeType = asset.mimeType?.trim() || DEFAULT_ADMIN_IMAGE_MIME_TYPE;
  const fallbackName = `${FALLBACK_FILENAME_PREFIX}-${Date.now()}-${index}.jpg`;
  return {
    uri: asset.uri,
    name: asset.fileName?.trim() || fallbackName,
    type: mimeType,
  };
}

export function AdminImagePicker(props: AdminImagePickerProps) {
  const {
    label,
    required = false,
    hint,
    error,
    warningText,
    disabled = false,
    allowsEditing = true,
    aspect,
    style,
  } = props;

  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const { notify } = useToast();
  const [isSheetVisible, setIsSheetVisible] = useState(false);

  const isMultiple = props.mode === 'multiple';
  const maxFiles = props.mode === 'multiple' ? (props.maxFiles ?? DEFAULT_MAX_FILES) : 1;
  const items: readonly AdminImageValue[] =
    props.mode === 'multiple' ? props.values : props.value ? [props.value] : [];
  const remainingSlots = Math.max(0, maxFiles - items.length);
  const canAddMore = !disabled && (isMultiple ? remainingSlots > 0 : true);

  const openSourceSheet = () => {
    if (!canAddMore) {
      return;
    }
    setIsSheetVisible(true);
  };

  const closeSourceSheet = () => {
    setIsSheetVisible(false);
  };

  const handlePickFromLibrary = async () => {
    closeSourceSheet();

    if (props.mode === 'multiple') {
      if (remainingSlots <= 0) {
        return;
      }
      const result = await imagePickerService.pickMultipleImagesFromLibrary(remainingSlots);
      if (result.status === 'permission_denied') {
        notify(t('admin.common.permissionDenied'), { tone: 'error' });
        return;
      }
      if (result.status === 'success') {
        const nextItems = result.assets.slice(0, remainingSlots).map((asset, index) => ({
          uri: asset.uri,
          file: toPickedAdminImage(asset, items.length + index),
        }));
        props.onChange([...props.values, ...nextItems]);
      }
      return;
    }

    const result = await imagePickerService.pickFromLibrary({ allowsEditing, aspect });
    if (result.status === 'permission_denied') {
      notify(t('admin.common.permissionDenied'), { tone: 'error' });
      return;
    }
    if (result.status === 'success') {
      props.onChange({
        uri: result.asset.uri,
        file: toPickedAdminImage(result.asset),
      });
    }
  };

  const handleCaptureFromCamera = async () => {
    closeSourceSheet();

    const result = await imagePickerService.captureFromCamera({ allowsEditing, aspect });
    if (result.status === 'permission_denied') {
      notify(t('admin.common.permissionDenied'), { tone: 'error' });
      return;
    }
    if (result.status !== 'success') {
      return;
    }

    const picked: AdminImageValue = {
      uri: result.asset.uri,
      file: toPickedAdminImage(result.asset, items.length),
    };

    if (props.mode === 'multiple') {
      if (remainingSlots <= 0) {
        return;
      }
      props.onChange([...props.values, picked]);
      return;
    }

    props.onChange(picked);
  };

  const handleRemove = (index: number) => {
    if (disabled) {
      return;
    }
    if (props.mode === 'multiple') {
      props.onChange(props.values.filter((_, itemIndex) => itemIndex !== index));
      return;
    }
    props.onChange(null);
  };

  const previewSize = theme.sizing.thumbnailSize.lg;
  const uploadTileHeight = isMultiple
    ? previewSize
    : theme.sizing.thumbnailSize.xl + theme.spacing.xl;

  return (
    <>
      <AppField
        label={label}
        required={required}
        error={error}
        helperText={
          isMultiple ? t('admin.common.galleryLimit', { count: items.length, max: maxFiles }) : hint
        }
        style={style}
      >
        <View style={{ gap: theme.spacing.sm }}>
          {warningText ? <InlineBanner tone="warning" message={warningText} /> : null}

          {!isMultiple && props.value ? (
            <View
              style={[
                styles.singlePreviewCard,
                {
                  backgroundColor: theme.colors.surfaceControl,
                  borderColor: error ? theme.colors.borderError : theme.colors.border,
                  borderWidth: theme.sizing.borderWidth,
                  borderRadius: theme.radius.card,
                  padding: theme.spacing.sm,
                  gap: theme.spacing.md,
                },
              ]}
            >
              <AppImage
                source={{ uri: props.value.uri }}
                radius="control"
                style={{ width: previewSize, height: previewSize }}
              />
              <View style={[styles.singleActions, { gap: theme.spacing.xs }]}>
                <Pressable
                  accessibilityRole="button"
                  disabled={disabled}
                  onPress={openSourceSheet}
                  style={({ pressed }) => [
                    styles.actionPill,
                    {
                      minHeight: theme.sizing.buttonHeight.sm,
                      paddingHorizontal: theme.spacing.md,
                      backgroundColor: theme.colors.surfaceCard,
                      borderColor: theme.colors.border,
                      borderWidth: theme.sizing.borderWidth,
                      borderRadius: theme.radius.button,
                      opacity: disabled ? 0.5 : pressed ? 0.78 : 1,
                    },
                  ]}
                >
                  <AppText variant="label" color="textPrimary">
                    {t('admin.common.changeImage')}
                  </AppText>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  disabled={disabled}
                  onPress={() => handleRemove(0)}
                  style={({ pressed }) => [
                    styles.actionPill,
                    {
                      minHeight: theme.sizing.buttonHeight.sm,
                      paddingHorizontal: theme.spacing.md,
                      backgroundColor: theme.colors.errorSoft,
                      borderColor: theme.colors.errorBorder,
                      borderWidth: theme.sizing.borderWidth,
                      borderRadius: theme.radius.button,
                      opacity: disabled ? 0.5 : pressed ? 0.78 : 1,
                    },
                  ]}
                >
                  <AppText variant="label" color="errorForeground">
                    {t('admin.common.removeImage')}
                  </AppText>
                </Pressable>
              </View>
            </View>
          ) : null}

          {!isMultiple && !props.value ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('admin.common.uploadImage')}
              disabled={disabled}
              onPress={openSourceSheet}
              style={({ pressed }) => [
                styles.dropzone,
                {
                  minHeight: uploadTileHeight,
                  backgroundColor: theme.colors.surfaceControl,
                  borderColor: error ? theme.colors.borderError : theme.colors.borderStrong,
                  borderWidth: theme.sizing.borderWidth,
                  borderStyle: 'dashed',
                  borderRadius: theme.radius.card,
                  padding: theme.spacing.lg,
                  gap: theme.spacing.xs,
                  opacity: disabled ? 0.5 : pressed ? 0.8 : 1,
                },
              ]}
            >
              <Upload size={theme.sizing.iconSize.lg} color={theme.colors.textSecondary} />
              <AppText variant="label" color="textPrimary">
                {t('admin.common.uploadImage')}
              </AppText>
              {hint ? (
                <AppText variant="caption" color="textMuted" align="center">
                  {hint}
                </AppText>
              ) : null}
            </Pressable>
          ) : null}

          {isMultiple ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={[styles.galleryRow, { gap: theme.spacing.sm }]}
            >
              {items.map((item, index) => (
                <View key={`${item.uri}-${index}`} style={styles.galleryItem}>
                  <AppImage
                    source={{ uri: item.uri }}
                    radius="control"
                    style={{
                      width: previewSize,
                      height: previewSize,
                      borderColor: theme.colors.border,
                      borderWidth: theme.sizing.borderWidth,
                    }}
                  />
                  {!disabled ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={t('admin.common.removeImage')}
                      hitSlop={theme.sizing.hitSlop.sm}
                      onPress={() => handleRemove(index)}
                      style={[
                        styles.removeBadge,
                        {
                          top: theme.spacing.xs,
                          end: theme.spacing.xs,
                          width: theme.sizing.iconSize.xl,
                          height: theme.sizing.iconSize.xl,
                          borderRadius: theme.radius.pill,
                          backgroundColor: theme.colors.overlay,
                        },
                      ]}
                    >
                      <X size={theme.sizing.iconSize.xs} color={theme.colors.textInverse} />
                    </Pressable>
                  ) : null}
                </View>
              ))}

              {remainingSlots > 0 ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('admin.common.addImages')}
                  disabled={disabled}
                  onPress={openSourceSheet}
                  style={({ pressed }) => [
                    styles.addTile,
                    {
                      width: previewSize,
                      height: previewSize,
                      backgroundColor: theme.colors.surfaceControl,
                      borderColor: error ? theme.colors.borderError : theme.colors.borderStrong,
                      borderWidth: theme.sizing.borderWidth,
                      borderStyle: 'dashed',
                      borderRadius: theme.radius.control,
                      gap: theme.spacing.xxs,
                      opacity: disabled ? 0.5 : pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  <Upload size={theme.sizing.iconSize.md} color={theme.colors.textSecondary} />
                  <AppText variant="caption" color="textSecondary" align="center" numberOfLines={1}>
                    {t('admin.common.add')}
                  </AppText>
                </Pressable>
              ) : null}
            </ScrollView>
          ) : null}
        </View>
      </AppField>

      <AppBottomSheet
        visible={isSheetVisible}
        onClose={closeSourceSheet}
        title={t('admin.common.chooseImageSource')}
        scrollable={false}
      >
        <View style={{ gap: theme.spacing.xs }}>
          <ListRow
            title={t('admin.common.pickFromLibrary')}
            leadingIcon={ImageIcon}
            onPress={() => {
              void handlePickFromLibrary();
            }}
          />
          <ListRow
            title={t('admin.common.captureFromCamera')}
            leadingIcon={Camera}
            onPress={() => {
              void handleCaptureFromCamera();
            }}
          />
        </View>
      </AppBottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  singlePreviewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  singleActions: {
    flex: 1,
    alignItems: 'flex-start',
  },
  actionPill: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropzone: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  galleryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  galleryItem: {
    position: 'relative',
  },
  removeBadge: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addTile: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
