import React from 'react';
import { StyleSheet, View } from 'react-native';

import { ProductCardSkeleton, Skeleton } from '@/components/feedback/Skeleton';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

import { HOME_LAYOUT, HOME_LIMITS } from '../constants';

const CATEGORY_SKELETON_INDICES = [0, 1, 2, 3];
const BRAND_SKELETON_INDICES = Array.from({ length: HOME_LIMITS.BRAND_COLUMNS }, (_, idx) => idx);

export function HomeSkeleton() {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.container,
        {
          paddingHorizontal: theme.spacing.screenPadding,
          gap: theme.spacing.section,
        },
      ]}
    >
      <Skeleton width="100%" height={theme.sizing.inputHeight.search} radius="input" />

      <View style={{ gap: theme.spacing.md }}>
        <View style={[styles.headerRow, { flexDirection: rowDirection }]}>
          <Skeleton width={120} height={22} radius="xs" />
          <Skeleton width={56} height={16} radius="xs" />
        </View>
        <View
          style={[styles.horizontalRow, { flexDirection: rowDirection, gap: theme.spacing.md }]}
        >
          {CATEGORY_SKELETON_INDICES.map((item) => (
            <Skeleton
              key={item}
              width={HOME_LAYOUT.CATEGORY_TILE_WIDTH}
              height={HOME_LAYOUT.CATEGORY_TILE_HEIGHT}
              radius="card"
            />
          ))}
        </View>
      </View>

      <View style={{ gap: theme.spacing.md }}>
        <View style={[styles.headerRow, { flexDirection: rowDirection }]}>
          <Skeleton width={140} height={22} radius="xs" />
          <Skeleton width={56} height={16} radius="xs" />
        </View>
        <View
          style={[styles.horizontalRow, { flexDirection: rowDirection, gap: theme.spacing.md }]}
        >
          <ProductCardSkeleton style={styles.productSkeleton} />
          <ProductCardSkeleton style={styles.productSkeleton} />
        </View>
      </View>

      <View style={{ gap: theme.spacing.md }}>
        <View style={[styles.headerRow, { flexDirection: rowDirection }]}>
          <Skeleton width={96} height={22} radius="xs" />
          <Skeleton width={56} height={16} radius="xs" />
        </View>
        <View style={[styles.brandRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
          {BRAND_SKELETON_INDICES.map((item) => (
            <View key={item} style={styles.brandCell}>
              <Skeleton width="100%" height={HOME_LAYOUT.BRAND_TILE_HEIGHT} radius="card" />
            </View>
          ))}
        </View>
      </View>

      <Skeleton width="100%" height={HOME_LAYOUT.COUPON_SKELETON_HEIGHT} radius="card" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  headerRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  horizontalRow: {
    overflow: 'hidden',
  },
  productSkeleton: {
    width: HOME_LAYOUT.PRODUCT_CARD_WIDTH,
  },
  brandRow: {
    width: '100%',
  },
  brandCell: {
    flex: 1,
  },
});
