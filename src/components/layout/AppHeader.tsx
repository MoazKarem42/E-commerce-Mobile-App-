import { Image } from 'expo-image';
import { Bell, Globe } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';

import brandMark from '../../../assets/brand-mark.png';

export interface AppHeaderProps {
  greeting?: string;
  brandName?: string;
  languageLabel?: string;
  onToggleLanguage?: () => void;
  onNotificationPress?: () => void;
  notificationBadge?: string;
  rightSlot?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function AppHeader({
  greeting,
  brandName,
  languageLabel,
  onToggleLanguage,
  onNotificationPress,
  notificationBadge,
  rightSlot,
  style,
}: AppHeaderProps) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const resolvedBrand = brandName ?? t('app.name');

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
          borderBottomColor: theme.colors.border,
          borderBottomWidth: theme.sizing.borderWidth,
          paddingHorizontal: theme.spacing.screenPadding,
          paddingVertical: theme.spacing.sm,
          minHeight: theme.sizing.headerHeight,
          gap: theme.spacing.sm,
        },
        style,
      ]}
    >
      <View style={styles.brandBlock}>
        <View style={[styles.brandRow, { gap: theme.spacing.sm }]}>
          <Image
            source={brandMark}
            contentFit="contain"
            style={[styles.brandMark, { borderRadius: theme.radius.sm }]}
            accessible={false}
          />
          <AppText variant="sectionTitle" color="textPrimary" numberOfLines={1}>
            {resolvedBrand}
          </AppText>
        </View>
        {greeting ? (
          <AppText variant="bodySmall" color="textSecondary" numberOfLines={1}>
            {greeting}
          </AppText>
        ) : null}
      </View>

      <View style={[styles.actions, { gap: theme.spacing.sm }]}>
        {onToggleLanguage && languageLabel ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={languageLabel}
            hitSlop={theme.sizing.hitSlop.sm}
            onPress={onToggleLanguage}
            style={({ pressed }) => [
              styles.languagePill,
              {
                backgroundColor: theme.colors.surfaceControl,
                borderColor: theme.colors.border,
                borderRadius: theme.radius.pill,
                paddingHorizontal: theme.spacing.md,
                gap: theme.spacing.xs,
                opacity: pressed ? 0.78 : 1,
              },
            ]}
          >
            <Globe size={theme.sizing.iconSize.xs} color={theme.colors.textSecondary} />
            <AppText variant="label" color="textPrimary">
              {languageLabel}
            </AppText>
          </Pressable>
        ) : null}

        {onNotificationPress ? (
          <View style={styles.bellWrapper}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                notificationBadge
                  ? t('home.a11y.notificationsWithCount', { count: notificationBadge })
                  : t('home.a11y.notifications')
              }
              hitSlop={theme.sizing.hitSlop.sm}
              onPress={onNotificationPress}
              style={({ pressed }) => [
                styles.iconButton,
                {
                  backgroundColor: theme.colors.surfaceControl,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radius.pill,
                  opacity: pressed ? 0.78 : 1,
                },
              ]}
            >
              <Bell size={theme.sizing.iconSize.md} color={theme.colors.textPrimary} />
            </Pressable>
            {notificationBadge ? (
              <View
                pointerEvents="none"
                style={[
                  styles.badge,
                  {
                    top: -theme.spacing.xs,
                    end: -theme.spacing.xs,
                    backgroundColor: theme.colors.accent,
                    borderColor: theme.colors.surface,
                    borderRadius: theme.radius.pill,
                    paddingHorizontal: theme.spacing.xs,
                  },
                ]}
              >
                <AppText variant="overline" color="accentForeground" tabularNums>
                  {notificationBadge}
                </AppText>
              </View>
            ) : null}
          </View>
        ) : null}

        {rightSlot}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  brandBlock: {
    flex: 1,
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
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  languagePill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    minHeight: 36,
  },
  bellWrapper: {
    position: 'relative',
  },
  iconButton: {
    width: 40,
    height: 40,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    minWidth: 18,
    minHeight: 18,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
