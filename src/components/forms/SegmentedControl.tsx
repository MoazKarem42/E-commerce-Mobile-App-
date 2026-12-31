import React from 'react';
import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  disabled?: boolean;
}

export interface SegmentedControlProps<T extends string> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  disabled = false,
  style,
}: SegmentedControlProps<T>) {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();

  return (
    <View
      accessibilityRole="tablist"
      style={[
        styles.track,
        {
          flexDirection: rowDirection,
          backgroundColor: theme.colors.surfaceCard,
          borderColor: theme.colors.border,
          borderWidth: theme.sizing.borderWidth,
          borderRadius: theme.radius.control,
          padding: theme.spacing.xxs,
          gap: theme.spacing.xxs,
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      {options.map((option) => {
        const isSelected = option.value === value;
        const isOptionDisabled = disabled || Boolean(option.disabled);

        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityLabel={option.label}
            accessibilityState={{ selected: isSelected, disabled: isOptionDisabled }}
            disabled={isOptionDisabled}
            hitSlop={theme.sizing.hitSlop.sm}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.segment,
              {
                borderRadius: theme.radius.control - theme.spacing.xxs,
                paddingHorizontal: theme.spacing.sm + theme.spacing.xxs,
                backgroundColor: isSelected
                  ? theme.colors.surfaceControl
                  : theme.colors.transparent,
                opacity: option.disabled && !disabled ? 0.5 : pressed && !isSelected ? 0.75 : 1,
              },
            ]}
          >
            <AppText
              variant="label"
              color={isSelected ? 'textPrimary' : 'textSecondary'}
              align="center"
              numberOfLines={1}
            >
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
  },
  segment: {
    flex: 1,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
