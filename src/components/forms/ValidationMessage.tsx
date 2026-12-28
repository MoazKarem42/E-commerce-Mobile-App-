import { AlertCircle, CheckCircle2, Info } from 'lucide-react-native';
import React from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppText, type TextColorToken } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

export type ValidationMessageTone = 'error' | 'helper' | 'success';

export interface ValidationMessageProps {
  message?: string;
  tone?: ValidationMessageTone;
  showIcon?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function ValidationMessage({
  message,
  tone = 'error',
  showIcon,
  style,
}: ValidationMessageProps) {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();

  if (!message) {
    return null;
  }

  const shouldShowIcon = showIcon ?? tone !== 'helper';
  const textColor: TextColorToken =
    tone === 'error' ? 'error' : tone === 'success' ? 'success' : 'textMuted';
  const iconColor =
    tone === 'error'
      ? theme.colors.error
      : tone === 'success'
        ? theme.colors.success
        : theme.colors.textMuted;
  const Icon = tone === 'error' ? AlertCircle : tone === 'success' ? CheckCircle2 : Info;

  return (
    <View
      accessibilityLiveRegion={tone === 'error' ? 'polite' : 'none'}
      style={[styles.row, { flexDirection: rowDirection, gap: theme.spacing.xs }, style]}
    >
      {shouldShowIcon ? (
        <Icon size={theme.sizing.iconSize.xs} color={iconColor} strokeWidth={2} />
      ) : null}
      <AppText variant="bodySmall" color={textColor} style={styles.text}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'flex-start',
  },
  text: {
    flex: 1,
  },
});
