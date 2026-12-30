import React from 'react';
import { StyleSheet, View } from 'react-native';

import { ProductCardSkeleton } from '@/components/feedback/Skeleton';
import { useAppTheme } from '@/hooks/useAppTheme';

export interface ProductGridSkeletonProps {
  count?: number;
}

export function ProductGridSkeleton({ count = 6 }: ProductGridSkeletonProps) {
  const { theme } = useAppTheme();
  const halfGutter = theme.spacing.listGap / 2;
  const rows = Math.ceil(count / 2);

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={{
        paddingHorizontal: theme.spacing.screenPadding - halfGutter,
        gap: theme.spacing.listGap,
      }}
    >
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <View key={rowIndex} style={styles.row}>
          <View style={[styles.cell, { paddingHorizontal: halfGutter }]}>
            <ProductCardSkeleton />
          </View>
          <View style={[styles.cell, { paddingHorizontal: halfGutter }]}>
            {rowIndex * 2 + 1 < count ? <ProductCardSkeleton /> : null}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    width: '100%',
  },
  cell: {
    flex: 1,
  },
});
