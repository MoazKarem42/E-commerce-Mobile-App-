import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';

export interface AuthIntroProps {
  title: string;
  subtitle: React.ReactNode;
}

export function AuthIntro({ title, subtitle }: AuthIntroProps) {
  const { theme } = useAppTheme();

  return (
    <View style={[styles.container, { gap: theme.spacing.xs }]}>
      <AppText variant="screenTitle" color="textPrimary">
        {title}
      </AppText>
      {typeof subtitle === 'string' ? (
        <AppText variant="body" color="textSecondary">
          {subtitle}
        </AppText>
      ) : (
        subtitle
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
});
