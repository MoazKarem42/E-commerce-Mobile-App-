import type { ImageSource } from 'expo-image';
import type { LucideIcon } from 'lucide-react-native';
import React from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppImage } from '@/components/common/AppImage';
import { AppSurface } from '@/components/ui/AppSurface';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';

export type BrandCardVariant = 'text' | 'icon';

export interface BrandCardProps {
  name: string;
  subtitle?: string;
  icon?: LucideIcon;
  imageSource?: ImageSource;
  variant?: BrandCardVariant;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

function getBrandInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return '';
  }
  return parts
    .slice(0, 2)
    .map((part) => part[0] ?? '')
    .join('')
    .toUpperCase();
}

export function BrandCard({
  name,
  subtitle,
  icon: Icon,
  imageSource,
  variant = 'text',
  onPress,
  style,
}: BrandCardProps) {
  const { theme } = useAppTheme();

  const isIcon = variant === 'icon';

  return (
    <AppSurface
      variant="card"
      radius="card"
      padding={isIcon ? 'md' : 'sm'}
      onPress={onPress}
      accessibilityLabel={subtitle ? `${name}, ${subtitle}` : name}
      style={[
        isIcon ? styles.iconCard : styles.textCard,
        {
          gap: isIcon ? theme.spacing.sm : theme.spacing.xxs,
        },
        style,
      ]}
    >
      {isIcon ? (
        <View
          style={[
            styles.iconWell,
            {
              backgroundColor: imageSource ? theme.colors.background : theme.colors.surfaceControl,
              borderRadius: theme.radius.full,
            },
          ]}
        >
          {imageSource ? (
            <AppImage source={imageSource} contentFit="contain" radius="full" style={styles.logo} />
          ) : Icon ? (
            <Icon
              size={theme.sizing.iconSize.lg}
              color={theme.colors.textPrimary}
              strokeWidth={theme.sizing.iconStroke.regular}
            />
          ) : (
            <AppText variant="label" color="textPrimary" weight="semibold" align="center">
              {getBrandInitials(name)}
            </AppText>
          )}
        </View>
      ) : null}

      <AppText
        variant={isIcon ? 'caption' : 'bodyMedium'}
        color="textPrimary"
        align="center"
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.8}
      >
        {name}
      </AppText>

      {subtitle ? (
        <AppText variant="caption" color="textSecondary" align="center" numberOfLines={1}>
          {subtitle}
        </AppText>
      ) : null}
    </AppSurface>
  );
}

const styles = StyleSheet.create({
  textCard: {
    minHeight: 68,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCard: {
    minHeight: 92,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWell: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  logo: {
    width: 30,
    height: 30,
  },
});
