import type { ImageSource } from 'expo-image';
import type { LucideIcon } from 'lucide-react-native';
import React from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppImage } from '@/components/common/AppImage';
import { AppSurface } from '@/components/ui/AppSurface';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

export type CategoryCardVariant = 'tile' | 'row';

export interface CategoryCardProps {
  title: string;
  icon: LucideIcon;
  imageSource?: ImageSource;
  variant?: CategoryCardVariant;
  subtitle?: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function CategoryCard({
  title,
  icon: Icon,
  imageSource,
  variant = 'tile',
  subtitle,
  onPress,
  style,
}: CategoryCardProps) {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();

  const isRow = variant === 'row';

  return (
    <AppSurface
      variant="card"
      radius="card"
      padding={isRow ? 'lg' : 'md'}
      onPress={onPress}
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
      style={[
        isRow ? styles.rowCard : styles.tileCard,
        {
          flexDirection: isRow ? rowDirection : 'column',
          gap: isRow ? theme.spacing.md : theme.spacing.sm,
        },
        style,
      ]}
    >
      <View
        style={[
          styles.iconWell,
          {
            backgroundColor: theme.colors.surfaceControl,
            borderRadius: theme.radius.control,
          },
        ]}
      >
        {imageSource ? (
          <AppImage
            source={imageSource}
            contentFit="cover"
            radius="control"
            fallbackIcon={Icon}
            fallbackIconSize={theme.sizing.iconSize.lg}
            style={styles.wellImage}
          />
        ) : (
          <Icon
            size={theme.sizing.iconSize.lg}
            color={theme.colors.textPrimary}
            strokeWidth={1.75}
          />
        )}
      </View>

      <View style={[isRow ? styles.rowText : styles.tileText, { gap: theme.spacing.xxs }]}>
        <AppText
          variant={isRow ? 'title' : 'caption'}
          color="textPrimary"
          align={isRow ? undefined : 'center'}
          numberOfLines={2}
        >
          {title}
        </AppText>
        {subtitle ? (
          <AppText
            variant="caption"
            color="textSecondary"
            align={isRow ? undefined : 'center'}
            numberOfLines={1}
          >
            {subtitle}
          </AppText>
        ) : null}
      </View>
    </AppSurface>
  );
}

const styles = StyleSheet.create({
  tileCard: {
    minWidth: 96,
    minHeight: 92,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowCard: {
    minHeight: 68,
    alignItems: 'center',
  },
  iconWell: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    overflow: 'hidden',
  },
  wellImage: {
    width: '100%',
    height: '100%',
  },
  tileText: {
    alignItems: 'center',
  },
  rowText: {
    flex: 1,
  },
});
