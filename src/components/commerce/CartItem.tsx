import type { ImageSource } from 'expo-image';
import { Trash2 } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppImage } from '@/components/common/AppImage';
import { AppBadge } from '@/components/ui/AppBadge';
import { AppSurface } from '@/components/ui/AppSurface';
import { AppText } from '@/components/ui/AppText';
import { IconButton } from '@/components/ui/IconButton';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

import { PriceDisplay } from './PriceDisplay';
import { QuantityStepper } from './QuantityStepper';

export interface CartItemProps {
  title: string;
  imageSource?: ImageSource;
  variantLabel?: string;
  price: number;
  originalPrice?: number;
  currency?: string;
  quantity: number;
  maxQuantity?: number;
  priceChangedMessage?: string;
  stockErrorMessage?: string;
  disabled?: boolean;
  loading?: boolean;
  onQuantityChange: (next: number) => void;
  onRemove: () => void;
  onPress?: () => void;
  removeLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export function CartItem({
  title,
  imageSource,
  variantLabel,
  price,
  originalPrice,
  currency = 'EGP',
  quantity,
  maxQuantity,
  priceChangedMessage,
  stockErrorMessage,
  disabled = false,
  loading = false,
  onQuantityChange,
  onRemove,
  onPress,
  removeLabel,
  style,
}: CartItemProps) {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();
  const { t } = useTranslation();

  const isBusy = disabled || loading;
  const resolvedRemoveLabel = removeLabel ?? t('components.removeItem');

  return (
    <AppSurface
      variant="card"
      radius="card"
      padding="md"
      style={[
        styles.card,
        {
          gap: theme.spacing.sm,
          opacity: disabled ? 0.6 : 1,
        },
        style,
      ]}
    >
      <View style={[styles.row, { flexDirection: rowDirection, gap: theme.spacing.md }]}>
        <Pressable
          disabled={!onPress}
          onPress={onPress}
          accessibilityRole={onPress ? 'button' : undefined}
          accessibilityLabel={title}
          style={({ pressed }) => [
            styles.thumbWrapper,
            {
              width: theme.sizing.thumbnailSize.lg,
              height: theme.sizing.thumbnailSize.lg,
              borderRadius: theme.radius.sm,
              backgroundColor: theme.colors.surfaceControl,
              opacity: pressed && onPress ? 0.88 : 1,
            },
          ]}
        >
          <AppImage source={imageSource} contentFit="cover" radius="sm" style={styles.thumb} />
        </Pressable>

        <View style={[styles.content, { gap: theme.spacing.xs }]}>
          <View style={[styles.header, { flexDirection: rowDirection, gap: theme.spacing.xs }]}>
            <Pressable
              disabled={!onPress}
              onPress={onPress}
              accessibilityRole={onPress ? 'button' : undefined}
              style={styles.flexOne}
            >
              <AppText variant="body" color="textPrimary" weight="semibold" numberOfLines={2}>
                {title}
              </AppText>
            </Pressable>
            <IconButton
              icon={Trash2}
              variant="ghost"
              size="sm"
              iconColor={theme.colors.textSecondary}
              disabled={isBusy}
              accessibilityLabel={resolvedRemoveLabel}
              onPress={onRemove}
              style={{
                marginTop: -(theme.spacing.xs + theme.spacing.xxs),
                marginEnd: -(theme.spacing.xs + theme.spacing.xxs),
              }}
            />
          </View>

          {variantLabel ? (
            <AppText variant="caption" color="textSecondary" numberOfLines={1}>
              {variantLabel}
            </AppText>
          ) : null}

          {priceChangedMessage ? (
            <AppBadge label={priceChangedMessage} tone="warning" size="sm" shape="pill" />
          ) : null}

          <View
            style={[
              styles.footer,
              {
                flexDirection: rowDirection,
                gap: theme.spacing.sm,
                marginTop: theme.spacing.xxs,
              },
            ]}
          >
            <PriceDisplay
              amount={price}
              originalAmount={originalPrice}
              currency={currency}
              size="sm"
            />
            <QuantityStepper
              value={quantity}
              min={1}
              max={maxQuantity}
              onChange={onQuantityChange}
              size="sm"
              disabled={disabled}
              loading={loading}
              error={Boolean(stockErrorMessage)}
            />
          </View>
        </View>
      </View>

      {stockErrorMessage ? (
        <AppText variant="bodySmall" color="error" accessibilityRole="alert">
          {stockErrorMessage}
        </AppText>
      ) : null}
    </AppSurface>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
  row: {
    alignItems: 'flex-start',
  },
  thumbWrapper: {
    overflow: 'hidden',
    flexShrink: 0,
  },
  thumb: {
    width: '100%',
    height: '100%',
  },
  content: {
    flex: 1,
  },
  header: {
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  flexOne: {
    flex: 1,
  },
  footer: {
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
});
