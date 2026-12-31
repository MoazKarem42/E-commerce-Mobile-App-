import React from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppText, type TextColorToken } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

import { ValidationMessage } from './ValidationMessage';

export interface AppFieldProps {
  label?: string;
  labelColor?: TextColorToken;
  required?: boolean;
  labelAction?: React.ReactNode;
  error?: string;
  helperText?: string;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}

export function AppField({
  label,
  labelColor = 'textSecondary',
  required = false,
  labelAction,
  error,
  helperText,
  style,
  children,
}: AppFieldProps) {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();

  const hasLabelRow = Boolean(label || labelAction);

  return (
    <View style={[styles.container, { gap: theme.spacing.xs + theme.spacing.xxs }, style]}>
      {hasLabelRow ? (
        <View style={[styles.labelRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
          {label ? (
            <View style={[styles.labelGroup, { flexDirection: rowDirection }]}>
              <AppText variant="label" color={labelColor}>
                {label}
              </AppText>
              {required ? (
                <AppText variant="label" color="accentText">
                  {' *'}
                </AppText>
              ) : null}
            </View>
          ) : (
            <View style={styles.spacer} />
          )}
          {labelAction ? <View style={styles.actionSlot}>{labelAction}</View> : null}
        </View>
      ) : null}

      {children}

      {error ? (
        <ValidationMessage message={error} tone="error" />
      ) : helperText ? (
        <ValidationMessage message={helperText} tone="helper" />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  labelRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  labelGroup: {
    flexShrink: 1,
    alignItems: 'center',
  },
  spacer: {
    flex: 1,
  },
  actionSlot: {
    flexShrink: 0,
  },
});
