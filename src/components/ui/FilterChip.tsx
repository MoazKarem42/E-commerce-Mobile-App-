import { type LucideIcon, X } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

import { AppText } from './AppText';

export interface FilterChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  onRemove?: () => void;
  startIcon?: LucideIcon;
  disabled?: boolean;
  accessibilityLabel?: string;
  removeAccessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export function FilterChip({
  label,
  selected = false,
  onPress,
  onRemove,
  startIcon: StartIcon,
  disabled = false,
  accessibilityLabel,
  removeAccessibilityLabel,
  style,
}: FilterChipProps) {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();
  const { t } = useTranslation();

  const backgroundColor = selected ? theme.colors.accent : theme.colors.surfaceCard;
  const borderColor = selected ? theme.colors.accent : theme.colors.border;
  const foregroundColor = selected ? theme.colors.accentForeground : theme.colors.textPrimary;
  const resolvedRemoveLabel = removeAccessibilityLabel ?? t('components.removeFilter', { label });

  const chipStyle: StyleProp<ViewStyle> = [
    styles.chip,
    {
      flexDirection: rowDirection,
      backgroundColor,
      borderColor,
      borderRadius: theme.radius.pill,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xs2,
      gap: theme.spacing.xs2,
      opacity: disabled ? 0.5 : 1,
    },
    style,
  ];

  // When a chip only supports removal, keep a single interactive Pressable to avoid nested buttons.
  if (onRemove && !onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={resolvedRemoveLabel}
        accessibilityState={{ selected, disabled }}
        disabled={disabled}
        hitSlop={{ top: 4, right: 0, bottom: 4, left: 0 }}
        onPress={onRemove}
        style={({ pressed }) => [chipStyle, pressed && !disabled && styles.pressed]}
      >
        {StartIcon ? (
          <StartIcon
            size={theme.sizing.iconSize.xs}
            color={foregroundColor}
            strokeWidth={theme.sizing.iconStroke.emphasis}
          />
        ) : null}

        <AppText
          variant="label"
          color={selected ? 'accentForeground' : 'textPrimary'}
          numberOfLines={1}
        >
          {label}
        </AppText>

        <View style={styles.removeIcon}>
          <X
            size={theme.sizing.iconSize.xs}
            color={foregroundColor}
            strokeWidth={theme.sizing.iconStroke.emphasis}
          />
        </View>
      </Pressable>
    );
  }

  if (onRemove && onPress) {
    return (
      <View style={chipStyle}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel ?? label}
          accessibilityState={{ selected, disabled }}
          disabled={disabled}
          hitSlop={{ top: 4, right: 0, bottom: 4, left: 4 }}
          onPress={onPress}
          style={({ pressed }) => [styles.innerAction, pressed && !disabled && styles.pressed]}
        >
          {StartIcon ? (
            <StartIcon
              size={theme.sizing.iconSize.xs}
              color={foregroundColor}
              strokeWidth={theme.sizing.iconStroke.emphasis}
            />
          ) : null}

          <AppText
            variant="label"
            color={selected ? 'accentForeground' : 'textPrimary'}
            numberOfLines={1}
          >
            {label}
          </AppText>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={resolvedRemoveLabel}
          disabled={disabled}
          hitSlop={theme.sizing.hitSlop.md}
          onPress={onRemove}
          style={({ pressed }) => [styles.removeButton, pressed && !disabled && styles.pressed]}
        >
          <X
            size={theme.sizing.iconSize.xs}
            color={foregroundColor}
            strokeWidth={theme.sizing.iconStroke.emphasis}
          />
        </Pressable>
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      hitSlop={{ top: 4, right: 0, bottom: 4, left: 0 }}
      onPress={onPress}
      style={({ pressed }) => [chipStyle, pressed && !disabled && styles.pressed]}
    >
      {StartIcon ? (
        <StartIcon
          size={theme.sizing.iconSize.xs}
          color={foregroundColor}
          strokeWidth={theme.sizing.iconStroke.emphasis}
        />
      ) : null}

      <AppText
        variant="label"
        color={selected ? 'accentForeground' : 'textPrimary'}
        numberOfLines={1}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 36,
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  innerAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  removeIcon: {
    alignItems: 'center',
    justifyContent: 'center',
    marginEnd: -2,
  },
  removeButton: {
    minWidth: 28,
    minHeight: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginEnd: -6,
  },
  pressed: {
    opacity: 0.85,
  },
});
