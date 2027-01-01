import { Layers, Tag } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppImage } from '@/components/common/AppImage';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';

import type { AdminSubCategoryDto, CategoryDto } from '../types';

export type AdminCategoryRowProps =
  | {
      type: 'category';
      item: CategoryDto;
      onEdit: (item: CategoryDto) => void;
      onDelete: (item: CategoryDto) => void;
      disabled?: boolean;
    }
  | {
      type: 'subcategory';
      item: AdminSubCategoryDto;
      parentName?: string;
      onEdit: (item: AdminSubCategoryDto) => void;
      onDelete: (item: AdminSubCategoryDto) => void;
      disabled?: boolean;
    };

export function AdminCategoryRow(props: AdminCategoryRowProps) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const subtitle =
    props.type === 'category'
      ? props.item.slug
      : props.parentName
        ? t('admin.categories.parentCategoryPrefix', { name: props.parentName })
        : props.item.slug;

  const handleEdit = () => {
    if (props.type === 'category') {
      props.onEdit(props.item);
      return;
    }
    props.onEdit(props.item);
  };

  const handleDelete = () => {
    if (props.type === 'category') {
      props.onDelete(props.item);
      return;
    }
    props.onDelete(props.item);
  };

  return (
    <AppCard padding="md" onPress={props.disabled ? undefined : handleEdit} style={styles.card}>
      <View style={[styles.row, { gap: theme.spacing.md }]}>
        {props.type === 'category' ? (
          <AppImage
            source={props.item.image ? { uri: props.item.image } : undefined}
            radius="sm"
            fallbackIcon={Tag}
            fallbackIconSize="md"
            style={[
              styles.thumbnail,
              {
                width: theme.sizing.thumbnailSize.sm,
                height: theme.sizing.thumbnailSize.sm,
                borderColor: theme.colors.border,
                borderWidth: theme.sizing.borderWidth,
              },
            ]}
          />
        ) : (
          <View
            style={[
              styles.iconBox,
              {
                width: theme.sizing.thumbnailSize.sm,
                height: theme.sizing.thumbnailSize.sm,
                backgroundColor: theme.colors.accentSoft,
                borderColor: theme.colors.accentBorder,
                borderWidth: theme.sizing.borderWidth,
                borderRadius: theme.radius.sm,
              },
            ]}
          >
            <Layers size={theme.sizing.iconSize.md} color={theme.colors.accentText} />
          </View>
        )}

        <View style={[styles.infoColumn, { gap: theme.spacing.xxs }]}>
          <AppText variant="title" color="textPrimary" numberOfLines={1}>
            {props.item.name}
          </AppText>
          {subtitle ? (
            <AppText variant="bodySmall" color="textSecondary" numberOfLines={1}>
              {subtitle}
            </AppText>
          ) : null}
        </View>

        <View style={[styles.actions, { gap: theme.spacing.md }]}>
          <AppButton
            label={t('admin.common.edit')}
            variant="secondary"
            size="sm"
            disabled={props.disabled}
            onPress={handleEdit}
          />
          <AppButton
            label={t('admin.common.delete')}
            variant="destructive"
            size="sm"
            disabled={props.disabled}
            onPress={handleDelete}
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
  },
  thumbnail: {
    flexShrink: 0,
  },
  iconBox: {
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  infoColumn: {
    flex: 1,
    minWidth: 0,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
  },
});
