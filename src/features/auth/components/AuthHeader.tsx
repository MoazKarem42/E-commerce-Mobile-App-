import { Image } from 'expo-image';
import { ArrowLeft } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

import brandMark from '../../../../assets/brand-mark.png';

export interface AuthHeaderProps {
  mode: 'brand' | 'title';
  title?: string;
  showBack?: boolean;
  onBackPress?: () => void;
  rightSlot?: React.ReactNode;
}

export function AuthHeader({
  mode,
  title,
  showBack = true,
  onBackPress,
  rightSlot,
}: AuthHeaderProps) {
  const { theme } = useAppTheme();
  const { iconMirrorStyle } = useDirection();
  const { t } = useTranslation();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
          borderBottomColor: theme.colors.border,
          borderBottomWidth: theme.sizing.borderWidth,
          paddingHorizontal: theme.spacing.lg,
          paddingVertical: theme.spacing.md,
          gap: theme.spacing.sm,
        },
      ]}
    >
      <View style={styles.startSlot}>
        {showBack ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('auth.a11y.back')}
            disabled={!onBackPress}
            onPress={onBackPress}
            style={({ pressed }) => [
              styles.backButton,
              {
                width: theme.sizing.minTouchTarget,
                height: theme.sizing.minTouchTarget,
                borderRadius: theme.radius.pill,
                backgroundColor: theme.colors.surfaceCard,
                borderColor: theme.colors.border,
                borderWidth: theme.sizing.borderWidth,
                opacity: !onBackPress ? 0.5 : pressed ? 0.75 : 1,
              },
            ]}
          >
            <View style={iconMirrorStyle}>
              <ArrowLeft
                size={theme.sizing.iconSize.lg}
                color={theme.colors.textPrimary}
                strokeWidth={1.75}
              />
            </View>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.centerSlot}>
        {mode === 'brand' ? (
          <View style={[styles.brandRow, { gap: theme.spacing.sm }]}>
            <Image
              source={brandMark}
              contentFit="contain"
              style={[styles.brandMark, { borderRadius: theme.radius.sm }]}
              accessible={false}
            />
            <AppText variant="sectionTitle" color="textPrimary" align="center" numberOfLines={1}>
              {t('auth.brandName')}
            </AppText>
          </View>
        ) : (
          <AppText variant="title" color="textPrimary" align="center" numberOfLines={1}>
            {title ?? ''}
          </AppText>
        )}
      </View>

      <View style={styles.endSlot}>{rightSlot}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  startSlot: {
    minWidth: 48,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  centerSlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  endSlot: {
    minWidth: 48,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  backButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandMark: {
    width: 28,
    height: 28,
  },
});
