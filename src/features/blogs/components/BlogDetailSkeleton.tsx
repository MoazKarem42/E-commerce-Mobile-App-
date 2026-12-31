import React from 'react';
import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/components/feedback/Skeleton';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

import { BLOGS_LAYOUT } from '../constants';

export function BlogDetailSkeleton() {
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
      <Skeleton width="26%" height={12} radius="xs" />
      <View style={{ gap: theme.spacing.xs }}>
        <Skeleton width="95%" height={24} radius="xs" />
        <Skeleton width="68%" height={24} radius="xs" />
      </View>

      <View style={[styles.authorRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
        <Skeleton width={theme.sizing.avatarSize.sm} height={theme.sizing.avatarSize.sm} circle />
        <View style={{ gap: theme.spacing.xs, flex: 1 }}>
          <Skeleton width="44%" height={14} radius="xs" />
          <Skeleton width="30%" height={12} radius="xs" />
        </View>
      </View>

      <Skeleton width="100%" height={BLOGS_LAYOUT.DETAIL_HERO_HEIGHT} radius="card" />

      <View style={{ gap: theme.spacing.sm, paddingTop: theme.spacing.xs }}>
        <Skeleton width="100%" height={14} radius="xs" />
        <Skeleton width="94%" height={14} radius="xs" />
        <Skeleton width="98%" height={14} radius="xs" />
        <Skeleton width="86%" height={14} radius="xs" />
        <Skeleton width="92%" height={14} radius="xs" />
        <Skeleton width="62%" height={14} radius="xs" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  authorRow: {
    alignItems: 'center',
  },
});
