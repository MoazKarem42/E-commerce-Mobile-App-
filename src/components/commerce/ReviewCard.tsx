import type { ImageSource } from 'expo-image';
import React from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppAvatar } from '@/components/ui/AppAvatar';
import { AppButton } from '@/components/ui/AppButton';
import { AppDivider } from '@/components/ui/AppDivider';
import { AppSurface } from '@/components/ui/AppSurface';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

import { RatingDisplay } from './RatingDisplay';

export interface ReviewCardProps {
  authorName: string;
  authorAvatarSource?: ImageSource;
  date: string;
  rating: number;
  body: string;
  editable?: boolean;
  editLabel?: string;
  deleteLabel?: string;
  onEdit?: () => void;
  onDelete?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function ReviewCard({
  authorName,
  authorAvatarSource,
  date,
  rating,
  body,
  editable = false,
  editLabel = 'Edit',
  deleteLabel = 'Delete',
  onEdit,
  onDelete,
  style,
}: ReviewCardProps) {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();

  return (
    <AppSurface
      variant="card"
      radius="card"
      padding="lg"
      style={[styles.card, { gap: theme.spacing.md }, style]}
    >
      <View style={[styles.header, { flexDirection: rowDirection, gap: theme.spacing.sm + 2 }]}>
        <AppAvatar source={authorAvatarSource} name={authorName} size="sm" />
        <View style={[styles.authorMeta, { gap: theme.spacing.xxs }]}>
          <AppText variant="body" color="textPrimary" weight="semibold" numberOfLines={1}>
            {authorName}
          </AppText>
          <AppText variant="caption" color="textSecondary" numberOfLines={1}>
            {date}
          </AppText>
        </View>
        <RatingDisplay rating={rating} size="sm" />
      </View>

      <AppText variant="body" color="textSecondary">
        {body}
      </AppText>

      {editable && (onEdit || onDelete) ? (
        <>
          <AppDivider />
          <View style={[styles.actions, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
            {onEdit ? (
              <AppButton
                label={editLabel}
                variant="secondary"
                size="sm"
                fullWidth
                onPress={onEdit}
                style={styles.flexOne}
              />
            ) : null}
            {onDelete ? (
              <AppButton
                label={deleteLabel}
                variant="destructive"
                size="sm"
                fullWidth
                onPress={onDelete}
                style={styles.flexOne}
              />
            ) : null}
          </View>
        </>
      ) : null}
    </AppSurface>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
  header: {
    alignItems: 'center',
  },
  authorMeta: {
    flex: 1,
  },
  actions: {
    alignItems: 'center',
  },
  flexOne: {
    flex: 1,
  },
});
