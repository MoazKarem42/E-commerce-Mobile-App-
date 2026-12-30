import type { ImageSource } from 'expo-image';
import { ChevronRight, Headphones, Percent } from 'lucide-react-native';
import React from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppImage } from '@/components/common/AppImage';
import { AppBadge } from '@/components/ui/AppBadge';
import { AppButton } from '@/components/ui/AppButton';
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

  const visualContent = imageSource ? (
    <AppImage source={imageSource} contentFit="cover" style={styles.fillImage} />
  ) : icon ? (
    icon
  ) : isPromo ? (
    <Percent size={theme.sizing.iconSize.hero} color={theme.colors.accentText} strokeWidth={1.75} />
  ) : (
    <Headphones
      size={theme.sizing.iconSize.hero}
      color={theme.colors.textMuted}
      strokeWidth={1.75}
    />
  );

  return (
    <AppSurface
      variant={isPromo ? 'card' : 'elevated'}
      radius="card"
      padding="lg"
      onPress={onPress}
      accessibilityLabel={`${title}. ${ctaLabel}`}
      style={[
        styles.banner,
        isPromo
          ? {
              borderColor: theme.colors.border,
              borderStartWidth: HOME_LAYOUT.PROMO_RAIL_WIDTH,
              borderStartColor: theme.colors.accentBrand,
            }
          : {
              borderColor: theme.colors.borderStrong,
            },
        style,
      ]}
    >
      <View
        style={[
          styles.row,
          {
            flexDirection: rowDirection,
            gap: theme.spacing.md,
          },
        ]}
      >
        <View style={[styles.copyColumn, { gap: isPromo ? theme.spacing.sm : theme.spacing.xs }]}>
          {isPromo ? (
            <AppBadge label={eyebrow} tone="brandSubtle" size="sm" shape="pill" />
          ) : (
            <AppText variant="overline" color="accentText" numberOfLines={1}>
              {eyebrow}
            </AppText>
          )}

          <AppText variant={isPromo ? 'sectionTitle' : 'h3'} color="textPrimary" numberOfLines={2}>
            {title}
          </AppText>

          <AppText variant="bodySmall" color="textSecondary" numberOfLines={2}>
            {subtitle}
          </AppText>

          {isPromo ? (
            <View
              accessible={false}
              importantForAccessibility="no-hide-descendants"
              pointerEvents="none"
              style={styles.ctaWrap}
            >
              <AppButton
                variant="primary"
                size="sm"
                label={ctaLabel}
                endIcon={
                  <View style={iconMirrorStyle}>
                    <ChevronRight
                      size={theme.sizing.iconSize.sm}
                      color={theme.colors.accentForeground}
                      strokeWidth={2}
                    />
                  </View>
                }
              />
            </View>
          ) : (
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
                  strokeWidth={2}
                />
              </View>
            </View>
          )}
        </View>

        <View
          style={[
            styles.visualTile,
            {
              width: tileSize,
              height: tileSize,
              borderRadius: theme.radius.sm,
              backgroundColor: theme.colors.surfaceControl,
              borderColor: theme.colors.borderSubtle,
              borderWidth: theme.sizing.borderWidth,
            },
          ]}
        >
          {visualContent}
        </View>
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
  ctaWrap: {
    alignSelf: 'flex-start',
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
