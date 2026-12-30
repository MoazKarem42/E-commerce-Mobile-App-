import { BookOpen } from 'lucide-react-native';
import React from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppImage } from '@/components/common/AppImage';
import { AppSurface } from '@/components/ui/AppSurface';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';

import { HOME_LAYOUT } from '../constants';

export interface JournalArticleCardProps {
  title: string;
  category: string;
  authorName: string;
  formattedDate: string;
  imageUri?: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function JournalArticleCard({
  title,
  category,
  authorName,
  formattedDate,
  imageUri,
  onPress,
  style,
}: JournalArticleCardProps) {
  const { theme } = useAppTheme();

  return (
    <AppSurface
      variant="card"
      radius="card"
      padding="none"
      onPress={onPress}
      accessibilityLabel={`${category}: ${title}`}
      style={[styles.card, style]}
    >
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
          source={imageUri ? { uri: imageUri } : undefined}
          contentFit="cover"
          fallbackIcon={BookOpen}
          fallbackIconSize={theme.sizing.iconSize.xxl}
          style={styles.image}
        />
      </View>

      <View
        style={[
          styles.body,
          {
            padding: theme.spacing.cardPadding,
            gap: theme.spacing.xs,
          },
        ]}
      >
        <AppText variant="overline" color="accentText" numberOfLines={1}>
          {category}
        </AppText>
        <AppText variant="title" color="textPrimary" numberOfLines={2}>
          {title}
        </AppText>
        <AppText variant="caption" color="textMuted" numberOfLines={1}>
          {`${authorName} · ${formattedDate}`}
        </AppText>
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
    height: HOME_LAYOUT.JOURNAL_IMAGE_HEIGHT,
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
