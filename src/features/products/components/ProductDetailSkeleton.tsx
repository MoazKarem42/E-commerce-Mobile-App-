import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Skeleton } from '@/components/feedback/Skeleton';
import { AppDivider } from '@/components/ui/AppDivider';
import { useAppTheme } from '@/hooks/useAppTheme';

import { PRODUCTS_DEFAULTS } from '../constants';

export function ProductDetailSkeleton() {
  const { theme } = useAppTheme();

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      contentContainerStyle={{ paddingBottom: theme.spacing.xxxl }}
    >
      <Skeleton width="100%" height={PRODUCTS_DEFAULTS.GALLERY_HEIGHT} radius="none" />

      <View
        style={[
          styles.body,
          {
            paddingHorizontal: theme.spacing.screenPadding,
            paddingTop: theme.spacing.lg,
            gap: theme.spacing.lg,
          },
        ]}
      >
        <View style={styles.spaceBetween}>
          <View style={[styles.inlineRow, { gap: theme.spacing.sm }]}>
            <Skeleton width={76} height={24} radius="sm" />
            <Skeleton width={92} height={18} radius="xs" />
          </View>
          <Skeleton width={108} height={24} radius="pill" />
        </View>

        <View style={{ gap: theme.spacing.sm }}>
          <Skeleton width="92%" height={28} radius="xs" />
          <Skeleton width="64%" height={28} radius="xs" />
        </View>

        <Skeleton width={144} height={20} radius="xs" />
        <Skeleton width={196} height={32} radius="xs" />

        <AppDivider />

        <View style={{ gap: theme.spacing.sm }}>
          <View style={styles.spaceBetween}>
            <Skeleton width={64} height={20} radius="xs" />
            <Skeleton width={48} height={16} radius="xs" />
          </View>
          <View style={[styles.inlineRow, { gap: theme.spacing.sm }]}>
            <Skeleton width={88} height={40} radius="control" />
            <Skeleton width={88} height={40} radius="control" />
            <Skeleton width={88} height={40} radius="control" />
          </View>
        </View>

        <AppDivider />

        <View style={styles.spaceBetween}>
          <Skeleton width={88} height={20} radius="xs" />
          <Skeleton width={116} height={38} radius="control" />
        </View>

        <AppDivider />

        <View style={{ gap: theme.spacing.sm }}>
          <Skeleton width={120} height={20} radius="xs" />
          <Skeleton width="100%" height={14} radius="xs" />
          <Skeleton width="96%" height={14} radius="xs" />
          <Skeleton width="72%" height={14} radius="xs" />
        </View>

        <Skeleton width="100%" height={148} radius="card" />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  body: {
    width: '100%',
  },
  spaceBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  inlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
