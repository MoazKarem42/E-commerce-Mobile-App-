import React from 'react';
import { StyleSheet, View } from 'react-native';

import { SectionHeader } from '@/components/layout';
import { AppText } from '@/components/ui';
import { useAppTheme } from '@/hooks/useAppTheme';

export interface PlaygroundSectionProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function PlaygroundSection({ title, subtitle, children }: PlaygroundSectionProps) {
  const { theme } = useAppTheme();

  return (
    <View style={[styles.section, { gap: theme.spacing.md }]}>
      <View style={{ gap: theme.spacing.xxs }}>
        <SectionHeader title={title} size="lg" />
        {subtitle ? (
          <AppText variant="bodySmall" color="textSecondary">
            {subtitle}
          </AppText>
        ) : null}
      </View>
      <View style={{ gap: theme.spacing.md }}>{children}</View>
    </View>
  );
}

export interface PlaygroundGroupProps {
  label: string;
  children: React.ReactNode;
}

export function PlaygroundGroup({ label, children }: PlaygroundGroupProps) {
  const { theme } = useAppTheme();

  return (
    <View style={{ gap: theme.spacing.sm }}>
      <AppText variant="overline" color="textMuted">
        {label}
      </AppText>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    width: '100%',
  },
});
