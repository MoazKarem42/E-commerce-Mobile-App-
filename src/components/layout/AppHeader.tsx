import { Bell, Globe } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';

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
          <View
            style={[
              styles.brandDot,
              {
                backgroundColor: theme.colors.accentBrand,
                borderRadius: theme.radius.pill,
              },
            ]}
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
                notificationBadge ? `${notificationBadge} notifications` : 'Notifications'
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
                    backgroundColor: theme.colors.accent,
                    borderColor: theme.colors.surface,
                    borderRadius: theme.radius.pill,
                    paddingHorizontal: theme.spacing.xs,
                  },
                ]}
              >
                <AppText
                  variant="overline"
                  color="accentForeground"
                  tabularNums
                  style={styles.badgeText}
                >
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
    borderBottomWidth: 1,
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
  brandDot: {
    width: 8,
    height: 8,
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
    top: -4,
    end: -4,
    minWidth: 18,
    height: 18,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: 10,
    lineHeight: 12,
  },
});
