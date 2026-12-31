import React from 'react';
import { useTranslation } from 'react-i18next';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppBadge } from '@/components/ui/AppBadge';
import { AppButton } from '@/components/ui/AppButton';
import { AppDivider } from '@/components/ui/AppDivider';
import { AppSurface } from '@/components/ui/AppSurface';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

export type AddressCardMode = 'manage' | 'selectable' | 'snapshot';

export interface AddressCardProps {
  label: string;
  phone?: string;
  addressLine: string;
  eyebrow?: string;
  isDefault?: boolean;
  defaultLabel?: string;
  mode?: AddressCardMode;
  selected?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  editLabel?: string;
  deleteLabel?: string;
  warningMessage?: string;
  style?: StyleProp<ViewStyle>;
}

export function AddressCard({
  label,
  phone,
  addressLine,
  eyebrow,
  isDefault = false,
  defaultLabel,
  mode = 'manage',
  selected = false,
  disabled = false,
  onSelect,
  onEdit,
  onDelete,
  editLabel,
  deleteLabel,
  warningMessage,
  style,
}: AddressCardProps) {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();
  const { t } = useTranslation();

  const resolvedDefaultLabel = defaultLabel ?? t('components.default');
  const resolvedEditLabel = editLabel ?? t('components.edit');
  const resolvedDeleteLabel = deleteLabel ?? t('components.delete');

  const isSelectable = mode === 'selectable';
  const isManage = mode === 'manage';

  const details = (
    <View style={[styles.details, { gap: theme.spacing.xxs }]}>
      {mode === 'snapshot' && eyebrow ? (
        <AppText variant="overline" color="textMuted" style={{ marginBottom: theme.spacing.xxs }}>
          {eyebrow}
        </AppText>
      ) : null}

      <View style={[styles.titleRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
        <AppText
          variant="title"
          color={disabled ? 'textDisabled' : 'textPrimary'}
          numberOfLines={1}
        >
          {label}
        </AppText>
        {isDefault ? (
          <AppBadge label={resolvedDefaultLabel} tone="success" size="sm" shape="pill" />
        ) : null}
      </View>

      {phone ? (
        <AppText
          variant="bodySmall"
          color="textSecondary"
          tabularNums
          numberOfLines={1}
          style={styles.ltrText}
        >
          {phone}
        </AppText>
      ) : null}

      <AppText variant="body" color="textSecondary">
        {addressLine}
      </AppText>

      {warningMessage ? (
        <AppText variant="caption" color="warning" style={{ marginTop: theme.spacing.xxs }}>
          {warningMessage}
        </AppText>
      ) : null}
    </View>
  );

  if (isSelectable) {
    return (
      <AppSurface
        variant="card"
        radius="card"
        padding="lg"
        selected={selected}
        disabled={disabled}
        onPress={onSelect}
        accessibilityRole="radio"
        accessibilityLabel={`${label}, ${addressLine}`}
        accessibilityState={{ selected, checked: selected, disabled }}
        style={[
          styles.selectableCard,
          { flexDirection: rowDirection, gap: theme.spacing.md },
          style,
        ]}
      >
        <View
          style={[
            styles.radioOuter,
            {
              borderRadius: theme.radius.full,
              borderColor: selected ? theme.colors.accentBrand : theme.colors.borderStrong,
              marginTop: theme.spacing.xxs,
            },
          ]}
        >
          {selected ? (
            <View
              style={[
                styles.radioInner,
                {
                  borderRadius: theme.radius.full,
                  backgroundColor: theme.colors.accentBrand,
                },
              ]}
            />
          ) : null}
        </View>
        {details}
      </AppSurface>
    );
  }

  return (
    <AppSurface
      variant="card"
      radius="card"
      padding="lg"
      style={[styles.card, { gap: theme.spacing.md }, style]}
    >
      {details}

      {isManage && (onEdit || onDelete) ? (
        <>
          <AppDivider />
          <View style={[styles.actions, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
            {onEdit ? (
              <AppButton
                label={resolvedEditLabel}
                variant="secondary"
                size="sm"
                fullWidth
                disabled={disabled}
                onPress={onEdit}
                style={styles.flexOne}
              />
            ) : null}
            {onDelete ? (
              <AppButton
                label={resolvedDeleteLabel}
                variant="destructive"
                size="sm"
                fullWidth
                disabled={disabled}
                onPress={onDelete}
                style={styles.flexOne}
              />
            ) : null}
          </View>
        </>
      ) : null}
    </AppSurface>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
  selectableCard: {
    width: '100%',
    minHeight: 44,
    alignItems: 'flex-start',
  },
  radioOuter: {
    width: 18,
    height: 18,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  radioInner: {
    width: 10,
    height: 10,
  },
  details: {
    flex: 1,
  },
  titleRow: {
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  actions: {
    alignItems: 'center',
  },
  flexOne: {
    flex: 1,
  },
  ltrText: {
    writingDirection: 'ltr',
  },
});
