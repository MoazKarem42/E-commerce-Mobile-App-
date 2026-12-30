import React from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { Skeleton } from '@/components/feedback/Skeleton';
import { useAppTheme } from '@/hooks/useAppTheme';

export interface CategoriesSkeletonProps {
  count?: number;
  style?: StyleProp<ViewStyle>;
}

const COLUMNS = 2;

export function CategoriesSkeleton({ count = 6, style }: CategoriesSkeletonProps) {
  const { theme } = useAppTheme();
  const halfGap = theme.spacing.md / 2;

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
              paddingBottom: theme.spacing.md,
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
            <Skeleton width={44} height={44} radius="control" />
            <Skeleton width="62%" height={12} radius="xs" />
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
