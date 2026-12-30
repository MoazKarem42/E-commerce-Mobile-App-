import React from 'react';
import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/components/feedback/Skeleton';
import { AppSurface } from '@/components/ui/AppSurface';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

const SKELETON_ITEMS = [0, 1];

export function CartSkeleton() {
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
          paddingTop: theme.spacing.lg,
          gap: theme.spacing.md,
        },
      ]}
    >
      {SKELETON_ITEMS.map((index) => (
        <AppSurface
          key={index}
          variant="card"
          radius="card"
          padding="md"
          style={[styles.itemCard, { flexDirection: rowDirection, gap: theme.spacing.md }]}
        >
          <Skeleton
            width={theme.sizing.thumbnailSize.lg}
            height={theme.sizing.thumbnailSize.lg}
            radius="sm"
          />
          <View style={[styles.itemContent, { gap: theme.spacing.sm }]}>
            <Skeleton width="82%" height={16} radius="xs" />
            <Skeleton width="42%" height={12} radius="xs" />
            <View
              style={[
                styles.itemFooter,
                { flexDirection: rowDirection, marginTop: theme.spacing.xs },
              ]}
            >
              <Skeleton width="35%" height={18} radius="xs" />
              <Skeleton width={96} height={32} radius="control" />
            </View>
          </View>
        </AppSurface>
      ))}

      <AppSurface variant="card" radius="card" padding="lg" style={{ gap: theme.spacing.md }}>
        <Skeleton width="40%" height={16} radius="xs" />
        <View style={[styles.couponRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
          <View style={styles.flexOne}>
            <Skeleton width="100%" height={theme.sizing.inputHeight.md} radius="input" />
          </View>
          <Skeleton width={88} height={theme.sizing.buttonHeight.md} radius="button" />
        </View>
      </AppSurface>

      <AppSurface variant="card" radius="card" padding="lg" style={{ gap: theme.spacing.sm }}>
        <View style={[styles.summaryRow, { flexDirection: rowDirection }]}>
          <Skeleton width="30%" height={14} radius="xs" />
          <Skeleton width="28%" height={14} radius="xs" />
        </View>
        <View style={[styles.summaryRow, { flexDirection: rowDirection }]}>
          <Skeleton width="24%" height={18} radius="xs" />
          <Skeleton width="34%" height={18} radius="xs" />
        </View>
      </AppSurface>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  itemCard: {
    alignItems: 'flex-start',
  },
  itemContent: {
    flex: 1,
  },
  itemFooter: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  couponRow: {
    alignItems: 'center',
  },
  flexOne: {
    flex: 1,
  },
  summaryRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
