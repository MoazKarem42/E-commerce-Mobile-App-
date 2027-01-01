import type { LucideIcon } from 'lucide-react-native';
import React from 'react';
import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

export interface BottomNavItem {
  key: string;
  label: string;
  icon: LucideIcon;
  badgeCount?: number;
  accessibilityLabel?: string;
}

export interface BottomNavigationProps {
  items: readonly BottomNavItem[];
  activeKey: string;
  onSelect: (key: string) => void;
  includeSafeAreaBottom?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function BottomNavigation({
  items,
  activeKey,
  onSelect,
  includeSafeAreaBottom = true,
  style,
}: BottomNavigationProps) {
  const { theme } = useAppTheme();
  const { direction } = useDirection();
  const insets = useSafeAreaInsets();

  const bottomPadding = includeSafeAreaBottom
    ? Math.max(theme.spacing.xs, insets.bottom)
    : theme.spacing.xs;

  return (
    <View
      accessibilityRole="tablist"
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          paddingTop: theme.spacing.xs,
          paddingBottom: bottomPadding,
          direction,
        },
        style,
      ]}
    >
      {items.map((item) => {
        const isActive = item.key === activeKey;
        const IconComponent = item.icon;
        const color = isActive ? theme.colors.accentText : theme.colors.textMuted;
        const badgeCount = item.badgeCount;
        const badgeLabel =
          typeof badgeCount === 'number' && badgeCount > 0
            ? badgeCount > 99
              ? '99+'
              : String(badgeCount)
            : undefined;

        return (
          <Pressable
            key={item.key}
            accessibilityRole="tab"
            accessibilityLabel={item.accessibilityLabel ?? item.label}
            accessibilityState={{ selected: isActive }}
            onPress={() => onSelect(item.key)}
            style={({ pressed }) => [
              styles.tab,
              {
                minHeight: Math.max(
                  theme.sizing.minTouchTarget,
                  theme.sizing.tabBarHeight - theme.spacing.sm,
                ),
                gap: theme.spacing.xxs,
                opacity: pressed ? 0.75 : 1,
              },
            ]}
          >
            <View style={styles.iconWrapper}>
              <IconComponent size={theme.sizing.iconSize.xl} color={color} />
              {badgeLabel ? (
                <View
                  pointerEvents="none"
                  style={[
                    styles.badge,
                    {
                      top: -theme.spacing.xs2,
                      end: -(theme.spacing.sm + theme.spacing.xxs),
                      backgroundColor: theme.colors.accent,
                      borderColor: theme.colors.surface,
                      borderRadius: theme.radius.pill,
                      paddingHorizontal: theme.spacing.xs,
                    },
                  ]}
                >
                  <AppText variant="caption" weight="bold" color="accentForeground" tabularNums>
                    {badgeLabel}
                  </AppText>
                </View>
              ) : null}
            </View>
            <AppText
              variant="label"
              color={isActive ? 'accentText' : 'textMuted'}
              numberOfLines={1}
              align="center"
            >
              {item.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    width: '100%',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapper: {
    position: 'relative',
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
