import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppSurface, AppText } from '@/components/ui';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import type { RadiusToken, SpacingToken, ThemeColors, TypographyVariant } from '@/theme';

import { PlaygroundGroup, PlaygroundSection } from './PlaygroundSection';

const COLOR_TOKENS: { key: keyof ThemeColors; label: string }[] = [
  { key: 'background', label: 'background' },
  { key: 'backgroundSecondary', label: 'backgroundSecondary' },
  { key: 'surfaceCard', label: 'surfaceCard' },
  { key: 'surfaceControl', label: 'surfaceControl' },
  { key: 'textPrimary', label: 'textPrimary' },
  { key: 'textSecondary', label: 'textSecondary' },
  { key: 'textMuted', label: 'textMuted' },
  { key: 'accent', label: 'accent' },
  { key: 'accentBrand', label: 'accentBrand' },
  { key: 'accentText', label: 'accentText' },
  { key: 'border', label: 'border' },
  { key: 'divider', label: 'divider' },
  { key: 'success', label: 'success' },
  { key: 'successSoft', label: 'successSoft' },
  { key: 'warning', label: 'warning' },
  { key: 'warningSoft', label: 'warningSoft' },
  { key: 'error', label: 'error' },
  { key: 'errorSoft', label: 'errorSoft' },
  { key: 'info', label: 'info' },
  { key: 'infoSoft', label: 'infoSoft' },
  { key: 'rating', label: 'rating' },
  { key: 'skeletonBase', label: 'skeletonBase' },
];

const TYPOGRAPHY_VARIANTS: TypographyVariant[] = [
  'display',
  'screenTitle',
  'sectionTitle',
  'subheading',
  'title',
  'bodyLarge',
  'body',
  'bodySmall',
  'caption',
  'label',
  'button',
  'price',
  'priceLarge',
  'overline',
];

const SPACING_TOKENS: SpacingToken[] = ['xs', 'sm', 'md', 'lg', 'xl', 'xxl', 'xxxl'];
const RADIUS_TOKENS: RadiusToken[] = ['xs', 'sm', 'md', 'lg', 'pill'];

export function TokensSection() {
  const { theme } = useAppTheme();
  const { language, rowDirection } = useDirection();
  const isAr = language === 'ar';

  const getSampleText = (variant: TypographyVariant) => {
    if (variant === 'price' || variant === 'priceLarge') {
      return isAr ? '14,999 ج.م' : '14,999 EGP';
    }
    if (variant === 'button') {
      return isAr ? 'أضف إلى السلة' : 'Add to cart';
    }
    if (variant === 'overline') {
      return isAr ? 'إلكترونيات مميزة' : 'Featured electronics';
    }
    return isAr ? 'زد لاين ستور للأجهزة الذكية' : 'Z Line Store Smart Hardware';
  };

  return (
    <PlaygroundSection
      title={isAr ? 'الرموز التصميمية (Tokens)' : 'Design Tokens'}
      subtitle={
        isAr
          ? 'الألوان والخطوط والمسافات والحواف المستمدة من useAppTheme.'
          : 'Semantic colors, typography scale, spacing, and radius from useAppTheme.'
      }
    >
      <PlaygroundGroup label={isAr ? 'الألوان الدلالية' : 'Colors'}>
        <AppSurface variant="card" padding="md">
          <View style={[styles.swatchGrid, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
            {COLOR_TOKENS.map(({ key, label }) => {
              const colorValue = theme.colors[key];
              return (
                <View key={key} style={[styles.swatchItem, { gap: theme.spacing.xs }]}>
                  <View
                    style={[
                      styles.swatchBox,
                      {
                        backgroundColor: colorValue,
                        borderColor: theme.colors.borderStrong,
                        borderRadius: theme.radius.sm,
                      },
                    ]}
                  />
                  <AppText variant="caption" color="textPrimary" numberOfLines={1}>
                    {label}
                  </AppText>
                  <AppText variant="caption" color="textMuted" tabularNums numberOfLines={1}>
                    {colorValue}
                  </AppText>
                </View>
              );
            })}
          </View>
        </AppSurface>
      </PlaygroundGroup>

      <PlaygroundGroup label={isAr ? 'مقياس الخطوط' : 'Typography'}>
        <AppSurface variant="card" padding="md" style={{ gap: theme.spacing.md }}>
          {TYPOGRAPHY_VARIANTS.map((variant) => (
            <View
              key={variant}
              style={[
                styles.typeRow,
                {
                  borderBottomColor: theme.colors.divider,
                  paddingBottom: theme.spacing.sm,
                  gap: theme.spacing.xxs,
                },
              ]}
            >
              <AppText variant="caption" color="accentText">
                {variant}
              </AppText>
              <AppText variant={variant} color="textPrimary">
                {getSampleText(variant)}
              </AppText>
            </View>
          ))}
        </AppSurface>
      </PlaygroundGroup>

      <PlaygroundGroup label={isAr ? 'المسافات' : 'Spacing'}>
        <AppSurface variant="card" padding="md" style={{ gap: theme.spacing.sm }}>
          {SPACING_TOKENS.map((token) => {
            const px = theme.spacing[token];
            return (
              <View
                key={token}
                style={[styles.spacingRow, { flexDirection: rowDirection, gap: theme.spacing.md }]}
              >
                <AppText variant="label" color="textSecondary" style={styles.tokenLabel}>
                  {token}
                </AppText>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.spacingBar,
                      {
                        width: px * 4,
                        maxWidth: '100%',
                        backgroundColor: theme.colors.accentBrand,
                        borderRadius: theme.radius.xs,
                      },
                    ]}
                  />
                </View>
                <AppText variant="caption" color="textMuted" tabularNums>
                  {px}dp
                </AppText>
              </View>
            );
          })}
        </AppSurface>
      </PlaygroundGroup>

      <PlaygroundGroup label={isAr ? 'انحناء الحواف' : 'Radius'}>
        <AppSurface variant="card" padding="md">
          <View style={[styles.radiusRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
            {RADIUS_TOKENS.map((token) => {
              const value = theme.radius[token];
              return (
                <View key={token} style={[styles.radiusItem, { gap: theme.spacing.xs }]}>
                  <View
                    style={[
                      styles.radiusBox,
                      {
                        backgroundColor: theme.colors.surfaceControl,
                        borderColor: theme.colors.accentBrand,
                        borderRadius: value,
                      },
                    ]}
                  />
                  <AppText variant="caption" color="textPrimary">
                    {token}
                  </AppText>
                  <AppText variant="caption" color="textMuted" tabularNums>
                    {value >= 999 ? '∞' : `${value}dp`}
                  </AppText>
                </View>
              );
            })}
          </View>
        </AppSurface>
      </PlaygroundGroup>
    </PlaygroundSection>
  );
}

const styles = StyleSheet.create({
  swatchGrid: {
    flexWrap: 'wrap',
  },
  swatchItem: {
    width: '47%',
    marginBottom: 4,
  },
  swatchBox: {
    width: '100%',
    height: 36,
    borderWidth: 1,
  },
  typeRow: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  spacingRow: {
    alignItems: 'center',
  },
  tokenLabel: {
    width: 44,
  },
  barTrack: {
    flex: 1,
  },
  spacingBar: {
    height: 10,
  },
  radiusRow: {
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  radiusItem: {
    alignItems: 'center',
    minWidth: 52,
  },
  radiusBox: {
    width: 48,
    height: 48,
    borderWidth: 1.5,
  },
});
