import { FolderPlus, Package, Plus, Tag } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { SectionHeader } from '@/components/layout/SectionHeader';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';

export interface DashboardQuickActionsProps {
  onAddProduct: () => void;
  onAddCategory: () => void;
  onAddBrand: () => void;
  onManageProducts: () => void;
}

export function DashboardQuickActions({
  onAddProduct,
  onAddCategory,
  onAddBrand,
  onManageProducts,
}: DashboardQuickActionsProps) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const renderTile = (
    label: string,
    icon: React.ReactNode,
    onPress: () => void,
    primary = false,
  ) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.tile,
        {
          minHeight: theme.sizing.buttonHeight.lg,
          borderRadius: theme.radius.card,
          paddingHorizontal: theme.spacing.md,
          paddingVertical: theme.spacing.sm,
          gap: theme.spacing.sm,
          backgroundColor: primary ? theme.colors.accent : theme.colors.surfaceCard,
          borderColor: primary ? theme.colors.accent : theme.colors.border,
          borderWidth: theme.sizing.borderWidth,
          opacity: pressed ? 0.82 : 1,
        },
      ]}
    >
      {icon}
      <AppText
        variant="label"
        color={primary ? 'accentForeground' : 'textPrimary'}
        numberOfLines={2}
        style={styles.tileLabel}
      >
        {label}
      </AppText>
    </Pressable>
  );

  return (
    <View style={{ gap: theme.spacing.md }}>
      <SectionHeader title={t('admin.dashboard.quickActions.title')} size="md" />

      <View style={{ gap: theme.spacing.md }}>
        <View style={[styles.row, { gap: theme.spacing.md }]}>
          {renderTile(
            t('admin.dashboard.quickActions.addProduct'),
            <Plus size={theme.sizing.iconSize.md} color={theme.colors.accentForeground} />,
            onAddProduct,
            true,
          )}
          {renderTile(
            t('admin.dashboard.quickActions.addCategory'),
            <FolderPlus size={theme.sizing.iconSize.md} color={theme.colors.textPrimary} />,
            onAddCategory,
          )}
        </View>

        <View style={[styles.row, { gap: theme.spacing.md }]}>
          {renderTile(
            t('admin.dashboard.quickActions.addBrand'),
            <Tag size={theme.sizing.iconSize.md} color={theme.colors.textPrimary} />,
            onAddBrand,
          )}
          {renderTile(
            t('admin.dashboard.quickActions.manageProducts'),
            <Package size={theme.sizing.iconSize.md} color={theme.colors.textPrimary} />,
            onManageProducts,
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  tile: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  tileLabel: {
    flex: 1,
  },
});
