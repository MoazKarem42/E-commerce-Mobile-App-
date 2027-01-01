import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';

export interface AuthFooterLinkProps {
  prompt: string;
  actionLabel: string;
  onPress: () => void;
  disabled?: boolean;
}

export function AuthFooterLink({
  prompt,
  actionLabel,
  onPress,
  disabled = false,
}: AuthFooterLinkProps) {
  const { theme } = useAppTheme();

  return (
    <View
      style={[
        styles.container,
        {
          borderTopColor: theme.colors.divider,
          borderTopWidth: theme.sizing.borderWidth,
          paddingTop: theme.spacing.lg,
          gap: theme.spacing.xs,
        },
      ]}
    >
      <AppText variant="body" color="textSecondary" align="center">
        {prompt}
      </AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={actionLabel}
        accessibilityState={{ disabled }}
        disabled={disabled}
        hitSlop={theme.sizing.hitSlop.lg}
        onPress={onPress}
        style={({ pressed }) => ({
          minHeight: theme.sizing.minTouchTarget,
          justifyContent: 'center',
          opacity: disabled ? 0.5 : pressed ? 0.7 : 1,
        })}
      >
        <AppText variant="button" color="accentText">
          {actionLabel}
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
