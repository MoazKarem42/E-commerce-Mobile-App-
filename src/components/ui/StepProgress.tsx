import React from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

export interface StepProgressProps {
  steps?: number;
  currentStep?: number;
  progress?: number;
  height?: number;
  style?: StyleProp<ViewStyle>;
}

export function StepProgress({
  steps,
  currentStep = 1,
  progress,
  height = 4,
  style,
}: StepProgressProps) {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();

  if (steps && steps > 0) {
    const clampedStep = Math.max(0, Math.min(steps, currentStep));
    return (
      <View
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: steps, now: clampedStep }}
        style={[styles.row, { flexDirection: rowDirection, gap: theme.spacing.xs }, style]}
      >
        {Array.from({ length: steps }).map((_, index) => {
          const isCompleted = index < clampedStep;
          return (
            <View
              key={index}
              style={[
                styles.segment,
                {
                  height,
                  borderRadius: theme.radius.pill,
                  backgroundColor: isCompleted
                    ? theme.colors.accentBrand
                    : theme.colors.borderStrong,
                },
              ]}
            />
          );
        })}
      </View>
    );
  }

  const clampedProgress = Math.max(0, Math.min(1, progress ?? 0));

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clampedProgress * 100) }}
      style={[
        styles.track,
        {
          height,
          borderRadius: theme.radius.pill,
          backgroundColor: theme.colors.surfaceControl,
        },
        style,
      ]}
    >
      <View
        style={{
          height: '100%',
          width: `${clampedProgress * 100}%`,
          borderRadius: theme.radius.pill,
          backgroundColor: theme.colors.accentBrand,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    width: '100%',
    alignItems: 'center',
  },
  segment: {
    flex: 1,
  },
  track: {
    width: '100%',
    overflow: 'hidden',
  },
});
