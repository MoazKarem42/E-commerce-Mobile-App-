import type { ImageSource } from 'expo-image';
import { ChevronRight } from 'lucide-react-native';
import React from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppImage } from '@/components/common/AppImage';
import { AppSurface } from '@/components/ui/AppSurface';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

import { HOME_LAYOUT } from '../constants';

export type HomePromoBannerVariant = 'promo' | 'spotlight';

export interface HomePromoBannerProps {
  variant: HomePromoBannerVariant;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  imageSource?: ImageSource;
  icon?: React.ReactNode;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}

export function HomePromoBanner({
  variant,
  eyebrow,
  title,
  subtitle,
  ctaLabel,
  imageSource,
  icon,
  onPress,
  style,
}: HomePromoBannerProps) {
  const { theme } = useAppTheme();
  const { rowDirection, iconMirrorStyle } = useDirection();

  const isPromo = variant === 'promo';
  const tileSize = isPromo ? HOME_LAYOUT.PROMO_TILE_SIZE : HOME_LAYOUT.SPOTLIGHT_TILE_SIZE;
  const hasVisual = Boolean(imageSource || icon);

  return (
    <AppSurface
      variant="elevated"
      radius="card"
      padding="lg"
      onPress={onPress}
      accessibilityLabel={`${title}. ${ctaLabel}`}
      style={[
        styles.banner,
        {
          borderColor: theme.colors.border,
        },
        style,
      ]}
    >
      <View
        style={[
          styles.row,
          {
            flexDirection: rowDirection,
            gap: theme.spacing.lg,
          },
        ]}
      >
        <View style={[styles.copyColumn, { gap: theme.spacing.xs }]}>
          <AppText variant="overline" color="accentText" numberOfLines={1}>
            {eyebrow}
          </AppText>

          <AppText variant={isPromo ? 'sectionTitle' : 'h3'} color="textPrimary" numberOfLines={2}>
            {title}
          </AppText>

          <AppText variant="bodySmall" color="textSecondary" numberOfLines={2}>
            {subtitle}
          </AppText>

          <View
            accessible={false}
            importantForAccessibility="no-hide-descendants"
            style={[
              styles.inlineCta,
              {
                flexDirection: rowDirection,
                gap: theme.spacing.xxs,
                marginTop: theme.spacing.xs,
              },
            ]}
          >
            <AppText variant="label" color="accentText">
              {ctaLabel}
            </AppText>
            <View style={iconMirrorStyle}>
              <ChevronRight
                size={theme.sizing.iconSize.sm}
                color={theme.colors.accentText}
                strokeWidth={theme.sizing.iconStroke.emphasis}
              />
            </View>
          </View>
        </View>

        {hasVisual ? (
          <View
            style={[
              styles.visualTile,
              {
                width: tileSize,
                height: tileSize,
                borderRadius: theme.radius.sm,
                backgroundColor: theme.colors.surfaceMedia,
              },
            ]}
          >
            {imageSource ? (
              <AppImage source={imageSource} contentFit="cover" style={styles.fillImage} />
            ) : (
              icon
            )}
          </View>
        ) : null}
      </View>
    </AppSurface>
  );
}

const styles = StyleSheet.create({
  banner: {
    width: '100%',
    overflow: 'hidden',
  },
  row: {
    alignItems: 'center',
  },
  copyColumn: {
    flex: 1,
    alignItems: 'flex-start',
  },
  inlineCta: {
    alignItems: 'center',
  },
  visualTile: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    flexShrink: 0,
  },
  fillImage: {
    width: '100%',
    height: '100%',
  },
});
