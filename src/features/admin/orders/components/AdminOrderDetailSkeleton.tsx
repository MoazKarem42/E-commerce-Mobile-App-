import React from 'react';
import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/components/feedback/Skeleton';
import { AppCard } from '@/components/ui/AppCard';
import { AppDivider } from '@/components/ui/AppDivider';
import { useAppTheme } from '@/hooks/useAppTheme';

export function AdminOrderDetailSkeleton() {
  const { theme } = useAppTheme();

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={{ gap: theme.spacing.lg }}
    >
      <AppCard padding="lg" style={{ gap: theme.spacing.md }}>
        <Skeleton width="42%" height={14} radius="xs" />
        <View style={styles.spaceBetweenRow}>
          <Skeleton width="34%" height={14} radius="xs" />
          <Skeleton width={76} height={24} radius="pill" />
        </View>
        <View style={styles.spaceBetweenRow}>
          <Skeleton width="38%" height={14} radius="xs" />
          <Skeleton width={64} height={24} radius="pill" />
        </View>
        <View style={styles.spaceBetweenRow}>
          <Skeleton width="36%" height={14} radius="xs" />
          <Skeleton width="32%" height={14} radius="xs" />
        </View>
        <View style={styles.spaceBetweenRow}>
          <Skeleton width="30%" height={14} radius="xs" />
          <Skeleton width="44%" height={14} radius="xs" />
        </View>
      </AppCard>

      <AppCard padding="lg" style={{ gap: theme.spacing.md }}>
        <Skeleton width="52%" height={14} radius="xs" />
        <View style={styles.spaceBetweenRow}>
          <Skeleton width="28%" height={14} radius="xs" />
          <Skeleton width="42%" height={14} radius="xs" />
        </View>
        <View style={styles.spaceBetweenRow}>
          <Skeleton width="26%" height={14} radius="xs" />
          <Skeleton width="36%" height={14} radius="xs" />
        </View>
        <View style={styles.spaceBetweenRow}>
          <Skeleton width="32%" height={14} radius="xs" />
          <Skeleton width="48%" height={14} radius="xs" />
        </View>
      </AppCard>

      <AppCard padding="lg" style={{ gap: theme.spacing.md }}>
        <Skeleton width="36%" height={18} radius="xs" />
        {[0, 1].map((itemIndex) => (
          <React.Fragment key={itemIndex}>
            <View style={[styles.itemRow, { gap: theme.spacing.md }]}>
              <Skeleton
                width={theme.sizing.thumbnailSize.sm}
                height={theme.sizing.thumbnailSize.sm}
                radius="sm"
              />
              <View style={[styles.itemInfo, { gap: theme.spacing.xs }]}>
                <Skeleton width="80%" height={14} radius="xs" />
                <Skeleton width="45%" height={12} radius="xs" />
              </View>
              <Skeleton width="20%" height={16} radius="xs" />
            </View>
            {itemIndex === 0 ? <AppDivider /> : null}
          </React.Fragment>
        ))}
      </AppCard>

      <AppCard padding="lg" style={{ gap: theme.spacing.sm }}>
        <Skeleton width="40%" height={18} radius="xs" />
        <View style={styles.spaceBetweenRow}>
          <Skeleton width="28%" height={14} radius="xs" />
          <Skeleton width="24%" height={14} radius="xs" />
        </View>
        <View style={styles.spaceBetweenRow}>
          <Skeleton width="26%" height={14} radius="xs" />
          <Skeleton width="20%" height={14} radius="xs" />
        </View>
        <AppDivider />
        <View style={styles.spaceBetweenRow}>
          <Skeleton width="24%" height={18} radius="xs" />
          <Skeleton width="30%" height={18} radius="xs" />
        </View>
      </AppCard>
    </View>
  );
}

const styles = StyleSheet.create({
  spaceBetweenRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemInfo: {
    flex: 1,
  },
});
