import type { TFunction } from 'i18next';
import { Package } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { PriceDisplay } from '@/components/commerce/PriceDisplay';
import { AppImage } from '@/components/common/AppImage';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppDivider } from '@/components/ui/AppDivider';
import { AppText } from '@/components/ui/AppText';
import { type BadgeTone, StatusBadge } from '@/components/ui/StatusBadge';
import { getEffectivePrice, type ProductListItemDto } from '@/features/products';
import { useAppTheme } from '@/hooks/useAppTheme';

import { ADMIN_PRODUCTS_DEFAULTS } from '../constants';

export interface AdminProductRowProps {
  product: ProductListItemDto;
  categoryName?: string;
  brandName?: string;
  onEdit: (product: ProductListItemDto) => void;
  onDelete: (product: ProductListItemDto) => void;
}

function getStockBadgeProps(quantity: number, t: TFunction): { label: string; tone: BadgeTone } {
  if (quantity <= 0) {
    return { label: t('admin.products.stock.outOfStock'), tone: 'error' };
  }
  if (quantity <= ADMIN_PRODUCTS_DEFAULTS.LOW_STOCK_THRESHOLD) {
    return { label: t('admin.products.stock.lowStock', { count: quantity }), tone: 'warning' };
  }
  return { label: t('admin.products.stock.inStock', { count: quantity }), tone: 'success' };
}

export function AdminProductRow({
  product,
  categoryName,
  brandName,
  onEdit,
  onDelete,
}: AdminProductRowProps) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const { currentPrice, originalPrice } = getEffectivePrice(product);
  const stockBadge = getStockBadgeProps(product.quantity, t);
  const colorsCount = product.availableColors?.length ?? 0;

  const metaParts: string[] = [];
  if (categoryName) {
    metaParts.push(categoryName);
  }
  if (brandName) {
    metaParts.push(brandName);
  }
  if (colorsCount > 0) {
    metaParts.push(t('admin.common.colorsCount', { count: colorsCount }));
  }
  const subtitle = metaParts.join(' · ');

  return (
    <AppCard padding="md" style={{ gap: theme.spacing.md }}>
      <View style={[styles.topRow, { gap: theme.spacing.md }]}>
        <AppImage
          source={product.imageCover ? { uri: product.imageCover } : undefined}
          radius="sm"
          fallbackIcon={Package}
          style={{
            width: theme.sizing.thumbnailSize.md,
            height: theme.sizing.thumbnailSize.md,
            borderColor: theme.colors.border,
            borderWidth: theme.sizing.borderWidth,
          }}
        />

        <View style={[styles.infoColumn, { gap: theme.spacing.xs }]}>
          <AppText variant="title" color="textPrimary" numberOfLines={2}>
            {product.title}
          </AppText>

          {subtitle ? (
            <AppText variant="caption" color="textSecondary" numberOfLines={1}>
              {subtitle}
            </AppText>
          ) : null}

          <PriceDisplay amount={currentPrice} originalAmount={originalPrice} size="sm" compact />
        </View>
      </View>

      <AppDivider />

      <View style={[styles.footerRow, { gap: theme.spacing.sm }]}>
        <StatusBadge label={stockBadge.label} tone={stockBadge.tone} />

        <View style={[styles.actionsRow, { gap: theme.spacing.md }]}>
          <AppButton
            label={t('admin.common.edit')}
            variant="secondary"
            size="sm"
            onPress={() => onEdit(product)}
          />
          <AppButton
            label={t('admin.common.delete')}
            variant="destructive"
            size="sm"
            onPress={() => onDelete(product)}
          />
        </View>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  infoColumn: {
    flex: 1,
    minWidth: 0,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
