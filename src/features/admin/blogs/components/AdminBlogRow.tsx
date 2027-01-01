import { BookOpen } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppImage } from '@/components/common/AppImage';
import { AppBadge } from '@/components/ui/AppBadge';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';

import type { BlogDto } from '../types';

export interface AdminBlogRowProps {
  blog: BlogDto;
  formattedDate: string;
  onEdit: (blog: BlogDto) => void;
  onDelete: (blog: BlogDto) => void;
  disabled?: boolean;
}

export function AdminBlogRow({
  blog,
  formattedDate,
  onEdit,
  onDelete,
  disabled = false,
}: AdminBlogRowProps) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const imageUri = blog.image?.trim() || null;
  const authorName = blog.author?.name?.trim() || t('admin.blogs.unknownAuthor');
  const categoryLabel = blog.category?.trim() || t('admin.blogs.defaultCategory');

  return (
    <AppCard variant="surface" padding="md" bordered style={styles.card}>
      <View style={{ gap: theme.spacing.md }}>
        <View style={[styles.topRow, { gap: theme.spacing.md }]}>
          <View
            style={[
              styles.thumbnail,
              {
                width: theme.sizing.thumbnailSize.xl,
                aspectRatio: theme.sizing.productImageRatio.journal,
                backgroundColor: theme.colors.surfaceControl,
                borderColor: theme.colors.border,
                borderWidth: theme.sizing.borderWidth,
                borderRadius: theme.radius.control,
              },
            ]}
          >
            {imageUri ? (
              <AppImage
                source={{ uri: imageUri }}
                radius="control"
                contentFit="cover"
                fallbackIcon={BookOpen}
                fallbackIconSize={theme.sizing.iconSize.xl}
                style={styles.thumbnailImage}
              />
            ) : (
              <BookOpen size={theme.sizing.iconSize.xl} color={theme.colors.textMuted} />
            )}
          </View>

          <View style={[styles.info, { gap: theme.spacing.xs }]}>
            <AppBadge label={categoryLabel} tone="brandSubtle" size="sm" />

            <AppText variant="title" color="textPrimary" numberOfLines={2}>
              {blog.title}
            </AppText>

            <View style={[styles.metaRow, { gap: theme.spacing.xs }]}>
              <AppText
                variant="caption"
                color="textSecondary"
                numberOfLines={1}
                style={styles.author}
              >
                {authorName}
              </AppText>
              <AppText variant="caption" color="textMuted">
                ·
              </AppText>
              <AppText variant="caption" color="textMuted" tabularNums numberOfLines={1}>
                {formattedDate}
              </AppText>
            </View>
          </View>
        </View>

        <View
          style={[
            styles.actionsRow,
            {
              borderTopColor: theme.colors.borderSubtle,
              borderTopWidth: theme.sizing.borderWidth,
              paddingTop: theme.spacing.sm,
              gap: theme.spacing.sm,
            },
          ]}
        >
          <AppButton
            label={t('admin.common.edit')}
            variant="secondary"
            size="sm"
            disabled={disabled}
            onPress={() => onEdit(blog)}
            style={styles.actionButton}
          />
          <AppButton
            label={t('admin.common.delete')}
            variant="destructive"
            size="sm"
            disabled={disabled}
            onPress={() => onDelete(blog)}
            style={styles.actionButton}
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
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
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
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  author: {
    flexShrink: 1,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  actionButton: {
    flex: 1,
  },
});
