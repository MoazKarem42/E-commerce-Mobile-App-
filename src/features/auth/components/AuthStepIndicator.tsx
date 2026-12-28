import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';

export interface AuthStepIndicatorProps {
  currentStep: 1 | 2 | 3;
}

export function AuthStepIndicator({ currentStep }: AuthStepIndicatorProps) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const steps: { step: 1 | 2 | 3; label: string }[] = [
    { step: 1, label: t('auth.steps.email') },
    { step: 2, label: t('auth.steps.verifyCode') },
    { step: 3, label: t('auth.steps.newPassword') },
  ];

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 1, max: 3, now: currentStep }}
      style={[styles.row, { gap: theme.spacing.sm }]}
    >
      {steps.map(({ step, label }) => {
        const isCompletedOrActive = step <= currentStep;
        const isCurrent = step === currentStep;

        return (
          <View key={step} style={[styles.column, { gap: theme.spacing.xs }]}>
            <View
              style={[
                styles.bar,
                {
                  borderRadius: theme.radius.pill,
                  backgroundColor: isCompletedOrActive
                    ? theme.colors.accentBrand
                    : theme.colors.border,
                },
              ]}
            />
            <AppText
              variant="caption"
              color={isCurrent ? 'textPrimary' : 'textSecondary'}
              numberOfLines={1}
            >
              {label}
            </AppText>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  column: {
    flex: 1,
  },
  bar: {
    width: '100%',
    height: 4,
  },
});
