import React from 'react';
import { type StyleProp, View, type ViewStyle } from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';
import type { SpacingToken } from '@/theme';

export type DividerOrientation = 'horizontal' | 'vertical';

export interface AppDividerProps {
  orientation?: DividerOrientation;
  inset?: boolean;
  spacing?: SpacingToken;
  style?: StyleProp<ViewStyle>;
}

export function AppDivider({
  orientation = 'horizontal',
  inset = false,
  spacing,
  style,
}: AppDividerProps) {
  const { theme } = useAppTheme();
  const gap = spacing ? theme.spacing[spacing] : 0;

  if (orientation === 'vertical') {
    return (
      <View
        style={[
          {
            width: theme.sizing.borderWidth,
            alignSelf: 'stretch',
            backgroundColor: theme.colors.divider,
            marginHorizontal: gap,
          },
          style,
        ]}
      />
    );
  }

  return (
    <View
      style={[
        {
          height: theme.sizing.borderWidth,
          alignSelf: 'stretch',
          backgroundColor: theme.colors.divider,
          marginVertical: gap,
          marginStart: inset ? theme.spacing.lg : 0,
        },
        style,
      ]}
    />
  );
}
