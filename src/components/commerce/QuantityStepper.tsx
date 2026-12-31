import { Minus, Plus } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

export type QuantityStepperSize = 'sm' | 'md';

export interface QuantityStepperProps {
  value: number;
  min?: number;
  max?: number;
  onChange: (next: number) => void;
  size?: QuantityStepperSize;
  disabled?: boolean;
  loading?: boolean;
  error?: boolean;
  errorMessage?: string;
  decrementLabel?: string;
  incrementLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export function QuantityStepper({
  value,
  min = 1,
  max,
  onChange,
  size = 'md',
  disabled = false,
  loading = false,
  error = false,
  errorMessage,
  decrementLabel,
  incrementLabel,
  style,
}: QuantityStepperProps) {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();
  const { t } = useTranslation();

  const resolvedDecrementLabel = decrementLabel ?? t('components.decreaseQuantity');
  const resolvedIncrementLabel = incrementLabel ?? t('components.increaseQuantity');

  const isSm = size === 'sm';
  const buttonDimension = isSm ? 32 : 36;
  const valueMinWidth = isSm ? 32 : 40;
  const iconSize = isSm ? theme.sizing.iconSize.xs : theme.sizing.iconSize.sm;
  const touchPad = Math.max(0, Math.ceil((theme.sizing.minTouchTarget - buttonDimension) / 2));
  const hitSlop =
    touchPad > 0 ? { top: touchPad, right: touchPad, bottom: touchPad, left: touchPad } : undefined;

  const canDecrement = !disabled && !loading && value > min;
  const canIncrement = !disabled && !loading && (max === undefined || value < max);

  return (
    <View style={[styles.root, { gap: theme.spacing.xs }, style]}>
      <View
        style={[
          styles.container,
          {
            flexDirection: rowDirection,
            backgroundColor: theme.colors.surfaceControl,
            borderColor: error ? theme.colors.borderError : theme.colors.border,
            borderWidth: theme.sizing.borderWidth,
            borderRadius: theme.radius.control,
            opacity: disabled ? 0.55 : 1,
          },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={resolvedDecrementLabel}
          accessibilityState={{ disabled: !canDecrement }}
          disabled={!canDecrement}
          hitSlop={hitSlop}
          onPress={() => onChange(Math.max(min, value - 1))}
          style={({ pressed }) => [
            styles.stepButton,
            {
              width: buttonDimension,
              height: buttonDimension,
              opacity: pressed && canDecrement ? 0.7 : 1,
            },
          ]}
        >
          <Minus
            size={iconSize}
            color={canDecrement ? theme.colors.textPrimary : theme.colors.textMuted}
            strokeWidth={2}
          />
        </Pressable>

        <View
          accessibilityLiveRegion="polite"
          style={[
            styles.valueBox,
            {
              minWidth: valueMinWidth,
              height: buttonDimension,
              borderStartWidth: theme.sizing.borderWidth,
              borderEndWidth: theme.sizing.borderWidth,
              borderColor: theme.colors.borderSubtle,
              paddingHorizontal: theme.spacing.xs + theme.spacing.xxs,
            },
          ]}
        >
          {loading ? (
            <ActivityIndicator size="small" color={theme.colors.textSecondary} />
          ) : (
            <AppText
              variant={isSm ? 'label' : 'body'}
              color="textPrimary"
              weight="semibold"
              tabularNums
              align="center"
            >
              {value}
            </AppText>
          )}
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={resolvedIncrementLabel}
          accessibilityState={{ disabled: !canIncrement }}
          disabled={!canIncrement}
          hitSlop={hitSlop}
          onPress={() => onChange(max !== undefined ? Math.min(max, value + 1) : value + 1)}
          style={({ pressed }) => [
            styles.stepButton,
            {
              width: buttonDimension,
              height: buttonDimension,
              opacity: pressed && canIncrement ? 0.7 : 1,
            },
          ]}
        >
          <Plus
            size={iconSize}
            color={canIncrement ? theme.colors.textPrimary : theme.colors.textMuted}
            strokeWidth={2}
          />
        </Pressable>
      </View>

      {errorMessage ? (
        <AppText variant="bodySmall" color="error" accessibilityRole="alert">
          {errorMessage}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignSelf: 'flex-start',
  },
  container: {
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  stepButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  valueBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
