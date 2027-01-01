import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppImage } from '@/components/common/AppImage';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';

import type { BrandDto } from '../types';

export interface AdminBrandRowProps {
  brand: BrandDto;
  onEdit: (brand: BrandDto) => void;
  onDelete: (brand: BrandDto) => void;
  disabled?: boolean;
}

function getBrandInitial(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) {
    return '?';
  }
  return Array.from(trimmed)[0]?.toUpperCase() ?? '?';
}

export function AdminBrandRow({ brand, onEdit, onDelete, disabled = false }: AdminBrandRowProps) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const [failedUri, setFailedUri] = useState<string | null>(null);

  const imageUri = brand.image?.trim() || null;
  const showImage = imageUri !== null && failedUri !== imageUri;

  return (
    <AppCard
      variant="surface"
      padding="md"
      bordered
      onPress={disabled ? undefined : () => onEdit(brand)}
      style={styles.card}
    >
      <View style={[styles.row, { gap: theme.spacing.md }]}>
        <View
          style={[
            styles.thumbnail,
            {
              width: theme.sizing.thumbnailSize.sm,
              height: theme.sizing.thumbnailSize.sm,
              backgroundColor: theme.colors.surfaceControl,
              borderColor: theme.colors.border,
              borderWidth: theme.sizing.borderWidth,
              borderRadius: theme.radius.control,
            },
          ]}
        >
          {showImage ? (
            <AppImage
              source={{ uri: imageUri }}
              radius="control"
              contentFit="cover"
              onError={() => setFailedUri(imageUri)}
              style={styles.thumbnailImage}
            />
          ) : (
            <AppText variant="title" color="textSecondary" align="center" numberOfLines={1}>
              {getBrandInitial(brand.name)}
            </AppText>
          )}
        </View>

        <View style={[styles.info, { gap: theme.spacing.xxs }]}>
          <AppText variant="title" color="textPrimary" numberOfLines={1}>
            {brand.name}
          </AppText>
          <AppText variant="bodySmall" color="textSecondary" numberOfLines={1}>
            {brand.slug}
          </AppText>
        </View>

        <View style={[styles.actions, { gap: theme.spacing.md }]}>
          <AppButton
            label={t('admin.common.edit')}
            variant="secondary"
            size="sm"
            disabled={disabled}
            onPress={() => onEdit(brand)}
          />
          <AppButton
            label={t('admin.common.delete')}
            variant="destructive"
            size="sm"
            disabled={disabled}
            onPress={() => onDelete(brand)}
          />
        </View>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  thumbnail: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    flexShrink: 0,
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  info: {
    flex: 1,
    minWidth: 0,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
  },
});
