import type { ImageSource } from 'expo-image';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { PriceDisplay } from '@/components/commerce/PriceDisplay';
import { AppImage } from '@/components/common/AppImage';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

export interface OrderItemSnapshotProps {
  title: string;
  meta: string;
  imageSource?: ImageSource;
  price: number;
  currency?: string;
}

export function OrderItemSnapshot({
  title,
  meta,
  imageSource,
  price,
  currency = 'EGP',
}: OrderItemSnapshotProps) {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();

  return (
    <View style={[styles.row, { flexDirection: rowDirection, gap: theme.spacing.md }]}>
      <View
        style={[
          styles.thumbnailWrapper,
          {
            width: theme.sizing.thumbnailSize.md,
            height: theme.sizing.thumbnailSize.md,
            borderRadius: theme.radius.sm,
            backgroundColor: theme.colors.surfaceControl,
            borderColor: theme.colors.borderSubtle,
            borderWidth: theme.sizing.borderWidth,
          },
        ]}
      >
        <AppImage source={imageSource} contentFit="cover" radius="sm" style={styles.thumbnail} />
      </View>

      <View style={[styles.details, { gap: theme.spacing.xs }]}>
        <AppText variant="body" color="textPrimary" weight="medium" numberOfLines={2}>
          {title}
        </AppText>
        <AppText variant="caption" color="textSecondary" numberOfLines={1}>
          {meta}
        </AppText>
        <PriceDisplay amount={price} currency={currency} size="sm" compact />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    width: '100%',
  },
  thumbnailWrapper: {
    overflow: 'hidden',
    flexShrink: 0,
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  details: {
    flex: 1,
  },
});
