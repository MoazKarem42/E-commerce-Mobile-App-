import React from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { Skeleton } from '@/components/feedback/Skeleton';
import { useAppTheme } from '@/hooks/useAppTheme';

export interface BrandsSkeletonProps {
  count?: number;
  style?: StyleProp<ViewStyle>;
}

const COLUMNS = 3;

export function BrandsSkeleton({ count = 9, style }: BrandsSkeletonProps) {
  const { theme } = useAppTheme();
  const halfGap = theme.spacing.sm / 2;

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.grid,
        {
          marginHorizontal: -halfGap,
        },
        style,
      ]}
    >
      {Array.from({ length: count }).map((_, index) => (
        <View
          key={index}
          style={[
            styles.cell,
            {
              width: `${100 / COLUMNS}%`,
              paddingHorizontal: halfGap,
              paddingBottom: theme.spacing.sm,
            },
          ]}
        >
          <View
            style={[
              styles.card,
              {
                backgroundColor: theme.colors.surfaceCard,
                borderColor: theme.colors.border,
                borderWidth: theme.sizing.borderWidth,
                borderRadius: theme.radius.card,
                padding: theme.spacing.md,
                gap: theme.spacing.sm,
              },
            ]}
          >
            <Skeleton width={44} height={44} circle />
            <Skeleton width="68%" height={12} radius="xs" />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    alignItems: 'stretch',
  },
  card: {
    minHeight: 92,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
