import React from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

export type CarouselDotsSize = 'sm' | 'md';

export interface CarouselDotsProps {
  count: number;
  activeIndex: number;
  size?: CarouselDotsSize;
  style?: StyleProp<ViewStyle>;
}

export function CarouselDots({ count, activeIndex, size = 'md', style }: CarouselDotsProps) {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();

  if (count <= 1) {
    return null;
  }

  const dotHeight = size === 'sm' ? 6 : 8;
  const activeWidth = size === 'sm' ? 18 : 24;
  const gap = size === 'sm' ? 6 : 8;
  const safeIndex = Math.max(0, Math.min(count - 1, activeIndex));

  return (
    <View
      accessibilityRole="adjustable"
      accessibilityLabel={`${safeIndex + 1} / ${count}`}
      style={[styles.container, { flexDirection: rowDirection, gap }, style]}
    >
      {Array.from({ length: count }).map((_, index) => {
        const isActive = index === safeIndex;
        return (
          <View
            key={index}
            style={{
              height: dotHeight,
              width: isActive ? activeWidth : dotHeight,
              borderRadius: theme.radius.pill,
              backgroundColor: isActive ? theme.colors.accentBrand : theme.colors.borderStrong,
            }}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
