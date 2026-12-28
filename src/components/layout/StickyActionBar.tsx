import React from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppTheme } from '@/hooks/useAppTheme';

export interface StickyActionBarProps {
  children: React.ReactNode;
  includeSafeAreaBottom?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function StickyActionBar({
  children,
  includeSafeAreaBottom = true,
  style,
}: StickyActionBarProps) {
  const { theme } = useAppTheme();
  const insets = useSafeAreaInsets();

  const bottomPadding = includeSafeAreaBottom
    ? Math.max(theme.spacing.md, insets.bottom)
    : theme.spacing.md;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          paddingHorizontal: theme.spacing.screenPadding,
          paddingTop: theme.spacing.md,
          paddingBottom: bottomPadding,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderTopWidth: 1,
  },
});
