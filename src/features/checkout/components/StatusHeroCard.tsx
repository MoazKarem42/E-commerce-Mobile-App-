import { CheckCircle2, Clock } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppSurface } from '@/components/ui/AppSurface';
import { AppText } from '@/components/ui/AppText';
import { type BadgeTone, StatusBadge } from '@/components/ui/StatusBadge';
import { useAppTheme } from '@/hooks/useAppTheme';

export type StatusHeroTone = 'success' | 'warning';

export interface StatusHeroCardProps {
  tone: StatusHeroTone;
  title: string;
  subtitle?: string;
  metaText?: string;
  badgeLabel: string;
  badgeTone: BadgeTone;
}

export function StatusHeroCard({
  tone,
  title,
  subtitle,
  metaText,
  badgeLabel,
  badgeTone,
}: StatusHeroCardProps) {
  const { theme } = useAppTheme();

  const isSuccess = tone === 'success';
  const iconBg = isSuccess ? theme.colors.successSoft : theme.colors.warningSoft;
  const iconBorder = isSuccess ? theme.colors.successBorder : theme.colors.warningBorder;
  const iconColor = isSuccess ? theme.colors.successForeground : theme.colors.warningForeground;
  const IconComponent = isSuccess ? CheckCircle2 : Clock;

  return (
    <AppSurface
      variant="card"
      radius="card"
      padding="xl"
      style={[styles.card, { gap: theme.spacing.md }]}
    >
      <View
        style={[
          styles.iconCircle,
          {
            backgroundColor: iconBg,
            borderColor: iconBorder,
            borderRadius: theme.radius.pill,
          },
        ]}
      >
        <IconComponent size={theme.sizing.iconSize.xxl} color={iconColor} />
      </View>

      <View style={[styles.textBlock, { gap: theme.spacing.xs }]}>
        <AppText variant="screenTitle" color="textPrimary" align="center">
          {title}
        </AppText>

        {metaText ? (
          <AppText variant="bodySmall" color="textSecondary" align="center" tabularNums>
            {metaText}
          </AppText>
        ) : null}

        {subtitle ? (
          <AppText variant="body" color="textSecondary" align="center">
            {subtitle}
          </AppText>
        ) : null}
      </View>

      <StatusBadge label={badgeLabel} tone={badgeTone} />
    </AppSurface>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    alignItems: 'center',
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBlock: {
    width: '100%',
    alignItems: 'center',
  },
});
