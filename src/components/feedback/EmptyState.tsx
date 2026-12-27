import { Inbox } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';

export interface EmptyStateProps {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

export function EmptyState({ title, subtitle, actionLabel, onAction, icon }: EmptyStateProps) {
  const { theme } = useAppTheme();

  return (
    <View style={[styles.container, { padding: theme.spacing.xxl, gap: theme.spacing.sm }]}>
      <View
        style={[
          styles.iconCircle,
          {
            backgroundColor: theme.colors.surfaceElevated,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.pill,
          },
        ]}
      >
        {icon ?? <Inbox size={theme.iconSizes.lg} color={theme.colors.textMuted} />}
      </View>

      <AppText variant="title" color="textPrimary" align="center">
        {title}
      </AppText>

      {subtitle ? (
        <AppText variant="bodySmall" color="textSecondary" align="center">
          {subtitle}
        </AppText>
      ) : null}

      {actionLabel && onAction ? (
        <View style={{ marginTop: theme.spacing.sm }}>
          <AppButton label={actionLabel} variant="secondary" size="sm" onPress={onAction} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
});
