import React from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';

import { LoadingIndicator } from './LoadingIndicator';

export interface LoadingStateProps {
  message?: string;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function LoadingState({ message, compact = false, style }: LoadingStateProps) {
  const { theme } = useAppTheme();

  return (
    <View
      style={[
        styles.container,
        {
          paddingVertical: compact ? theme.spacing.lg : theme.spacing.xxxl,
        },
        style,
      ]}
    >
      <LoadingIndicator size={compact ? 'sm' : 'md'} label={message} />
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
