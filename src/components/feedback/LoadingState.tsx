import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';

export interface LoadingStateProps {
  message?: string;
  compact?: boolean;
}

export function LoadingState({ message, compact = false }: LoadingStateProps) {
  const { theme } = useAppTheme();

  return (
    <View
      style={[
        styles.container,
        {
          paddingVertical: compact ? theme.spacing.lg : theme.spacing.xxxl,
          gap: theme.spacing.md,
        },
      ]}
    >
      <ActivityIndicator size={compact ? 'small' : 'large'} color={theme.colors.accent} />
      {message ? (
        <AppText variant="bodySmall" color="textSecondary" align="center">
          {message}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
});
