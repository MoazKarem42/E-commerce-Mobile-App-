import { BookOpen } from 'lucide-react-native';
import React from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppImage } from '@/components/common/AppImage';
import { AppSurface } from '@/components/ui/AppSurface';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';

import { BLOGS_LAYOUT } from '../constants';

export interface BlogArticleCardProps {
  title: string;
  category: string;
  excerpt?: string;
  authorName: string;
  formattedDate: string;
  imageUri?: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function BlogArticleCard({
  title,
  category,
  excerpt,
  authorName,
  formattedDate,
  imageUri,
  onPress,
  style,
}: BlogArticleCardProps) {
  const { theme } = useAppTheme();

  const hasImage = Boolean(imageUri?.trim());
  const metaLine = [authorName.trim(), formattedDate.trim()].filter(Boolean).join(' · ');

  return (
    <AppSurface
      variant="card"
      radius="card"
      padding="none"
      onPress={onPress}
      accessibilityLabel={`${category}: ${title}`}
      style={[styles.card, style]}
    >
      {hasImage ? (
        <View
          style={[
            styles.media,
            {
              backgroundColor: theme.colors.surfaceControl,
              borderBottomColor: theme.colors.borderSubtle,
              borderBottomWidth: theme.sizing.borderWidth,
            },
          ]}
        >
          <AppImage
            source={{ uri: imageUri }}
            contentFit="cover"
            fallbackIcon={BookOpen}
            fallbackIconSize={theme.sizing.iconSize.xxl}
            style={styles.image}
          />
        </View>
      ) : null}

      <View
        style={[
          styles.body,
          {
            padding: theme.spacing.cardPadding,
            gap: theme.spacing.xs,
          },
        ]}
      >
        {category ? (
          <AppText variant="overline" color="accentText" numberOfLines={1}>
            {category}
          </AppText>
        ) : null}

        <AppText variant="title" color="textPrimary" numberOfLines={2}>
          {title}
        </AppText>

        {excerpt ? (
          <AppText variant="bodySmall" color="textSecondary" numberOfLines={3}>
            {excerpt}
          </AppText>
        ) : null}

        {metaLine ? (
          <AppText
            variant="caption"
            color="textMuted"
            numberOfLines={1}
            style={{ marginTop: theme.spacing.xs }}
          >
            {metaLine}
          </AppText>
        ) : null}
      </View>
    </AppSurface>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    overflow: 'hidden',
  },
  media: {
    width: '100%',
    height: BLOGS_LAYOUT.CARD_COVER_HEIGHT,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  body: {
    width: '100%',
  },
});
