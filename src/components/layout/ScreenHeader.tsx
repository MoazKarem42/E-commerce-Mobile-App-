import { Image } from 'expo-image';
import { ArrowLeft } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

import brandMark from '../../../assets/brand-mark.png';

export type ScreenHeaderVariant = 'stack' | 'auth' | 'minimal' | 'onboarding';

export interface ScreenHeaderProps {
  variant?: ScreenHeaderVariant;
  title?: string;
  subtitle?: string;
  brandName?: string;
  showBack?: boolean;
  onBackPress?: () => void;
  rightSlot?: React.ReactNode;
  bordered?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function ScreenHeader({
  variant = 'stack',
  title,
  subtitle,
  brandName,
  showBack = false,
  onBackPress,
  rightSlot,
  bordered,
  style,
}: ScreenHeaderProps) {
  const { theme } = useAppTheme();
  const { iconMirrorStyle } = useDirection();
  const { t } = useTranslation();

  const shouldBorder = bordered ?? variant === 'stack';
  const hasBackButton = showBack && Boolean(onBackPress);

  const backButton = hasBackButton ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('common.back')}
      hitSlop={theme.sizing.hitSlop.sm}
      onPress={onBackPress}
      style={({ pressed }) => [
        styles.backButton,
        {
          backgroundColor: theme.colors.surfaceControl,
          borderColor: theme.colors.border,
          borderWidth: theme.sizing.borderWidth,
          borderRadius: theme.radius.pill,
          opacity: pressed ? 0.75 : 1,
        },
      ]}
    >
      <View style={iconMirrorStyle}>
        <ArrowLeft size={theme.sizing.iconSize.md} color={theme.colors.textPrimary} />
      </View>
    </Pressable>
  ) : null;

  const brandBlock = (
    <View style={[styles.brandRow, { gap: theme.spacing.sm }]}>
      <Image
        source={brandMark}
        contentFit="contain"
        style={[styles.brandMark, { borderRadius: theme.radius.sm }]}
        accessible={false}
      />
      <AppText variant="sectionTitle" color="textPrimary" numberOfLines={1}>
        {brandName ?? t('app.name')}
      </AppText>
    </View>
  );

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: variant === 'stack' ? theme.colors.surface : theme.colors.transparent,
          borderBottomColor: theme.colors.border,
          borderBottomWidth: shouldBorder ? theme.sizing.borderWidth : 0,
          paddingHorizontal: theme.spacing.screenPadding,
          paddingVertical: theme.spacing.sm,
        },
        style,
      ]}
    >
      {variant === 'stack' ? (
        <View
          style={[
            styles.bar,
            { minHeight: theme.sizing.headerHeight - theme.spacing.sm, gap: theme.spacing.sm },
          ]}
        >
          <View style={styles.sideSlot}>{backButton}</View>

          <View style={styles.centerSlot}>
            {title ? (
              <AppText variant="sectionTitle" color="textPrimary" align="center" numberOfLines={1}>
                {title}
              </AppText>
            ) : null}
            {subtitle ? (
              <AppText variant="caption" color="textSecondary" align="center" numberOfLines={1}>
                {subtitle}
              </AppText>
            ) : null}
          </View>

          <View style={[styles.sideSlot, styles.endSlot]}>{rightSlot}</View>
        </View>
      ) : null}

      {variant === 'minimal' ? (
        <View
          style={[
            styles.bar,
            { minHeight: theme.sizing.headerHeight - theme.spacing.sm, gap: theme.spacing.sm },
          ]}
        >
          <View style={styles.sideSlot}>{backButton}</View>
          <View style={[styles.sideSlot, styles.endSlot]}>{rightSlot}</View>
        </View>
      ) : null}

      {variant === 'onboarding' ? (
        <View
          style={[
            styles.bar,
            { minHeight: theme.sizing.headerHeight - theme.spacing.sm, gap: theme.spacing.sm },
          ]}
        >
          {hasBackButton ? backButton : brandBlock}
          <View style={[styles.sideSlot, styles.endSlot]}>{rightSlot}</View>
        </View>
      ) : null}

      {variant === 'auth' ? (
        <View style={{ gap: theme.spacing.md }}>
          <View
            style={[
              styles.bar,
              { minHeight: theme.sizing.headerHeight - theme.spacing.sm, gap: theme.spacing.sm },
            ]}
          >
            <View style={styles.authLeft}>
              {backButton}
              {!hasBackButton ? brandBlock : null}
            </View>
            {hasBackButton ? brandBlock : null}
            <View style={[styles.sideSlot, styles.endSlot]}>{rightSlot}</View>
          </View>

          {title || subtitle ? (
            <View style={{ gap: theme.spacing.xs }}>
              {title ? (
                <AppText variant="screenTitle" color="textPrimary">
                  {title}
                </AppText>
              ) : null}
              {subtitle ? (
                <AppText variant="body" color="textSecondary">
                  {subtitle}
                </AppText>
              ) : null}
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sideSlot: {
    minWidth: 44,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  endSlot: {
    alignItems: 'flex-end',
  },
  centerSlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  authLeft: {
    minWidth: 44,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandMark: {
    width: 24,
    height: 24,
  },
});
