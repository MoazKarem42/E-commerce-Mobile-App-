import React, { type ReactNode } from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppDivider } from '@/components/ui/AppDivider';
import { AppSurface } from '@/components/ui/AppSurface';
import { AppText, type TextColorToken } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

export type OrderSummaryRowTone = 'default' | 'muted' | 'success' | 'accent' | 'error';

export interface OrderSummaryRow {
  label: string;
  value: string;
  tone?: OrderSummaryRowTone;
}

export interface OrderSummaryCardProps {
  title?: string;
  rows: readonly OrderSummaryRow[];
  totalLabel: string;
  totalValue: string;
  footer?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

const TONE_COLOR_MAP: Record<OrderSummaryRowTone, TextColorToken> = {
  default: 'textPrimary',
  muted: 'textSecondary',
  success: 'success',
  accent: 'accentText',
  error: 'error',
};

export function OrderSummaryCard({
  title,
  rows,
  totalLabel,
  totalValue,
  footer,
  style,
}: OrderSummaryCardProps) {
  const { theme } = useAppTheme();
  const { rowDirection, textAlignEnd } = useDirection();

  return (
    <AppSurface
      variant="card"
      radius="card"
      padding="lg"
      style={[styles.card, { gap: theme.spacing.md }, style]}
    >
      {title ? (
        <AppText variant="subheading" color="textPrimary">
          {title}
        </AppText>
      ) : null}

      <View style={[styles.rows, { gap: theme.spacing.sm }]}>
        {rows.map((row, index) => {
          const valueColor = TONE_COLOR_MAP[row.tone ?? 'default'];
          return (
            <View
              key={`${row.label}-${index}`}
              style={[styles.row, { flexDirection: rowDirection, gap: theme.spacing.sm }]}
            >
              <AppText variant="body" color="textSecondary" style={styles.label}>
                {row.label}
              </AppText>
              <AppText
                variant="body"
                color={valueColor}
                weight="medium"
                tabularNums
                style={{ textAlign: textAlignEnd }}
              >
                {row.value}
              </AppText>
            </View>
          );
        })}
      </View>

      <AppDivider />

      <View style={[styles.row, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
        <AppText variant="subheading" color="textPrimary">
          {totalLabel}
        </AppText>
        <AppText variant="subheading" color="textPrimary" tabularNums>
          {totalValue}
        </AppText>
      </View>

      {footer ? <View style={{ marginTop: theme.spacing.xs }}>{footer}</View> : null}
    </AppSurface>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
  rows: {
    width: '100%',
  },
  row: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    flex: 1,
  },
});
