import { Globe } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

export interface LanguageTogglePillProps {
  disabled?: boolean;
}

export function LanguageTogglePill({ disabled = false }: LanguageTogglePillProps) {
  const { theme } = useAppTheme();
  const { language, changeLanguage } = useDirection();
  const { t } = useTranslation();

  const handlePress = () => {
    void changeLanguage(language === 'en' ? 'ar' : 'en');
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('auth.a11y.switchLanguage')}
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={theme.sizing.hitSlop.sm}
      onPress={handlePress}
      style={({ pressed }) => [
        styles.pill,
        {
          minHeight: theme.sizing.buttonHeight.sm,
          paddingHorizontal: theme.spacing.md,
          gap: theme.spacing.xs,
          backgroundColor: theme.colors.surfaceControl,
          borderColor: theme.colors.border,
          borderWidth: theme.sizing.borderWidth,
          borderRadius: theme.radius.pill,
          opacity: disabled ? 0.5 : pressed ? 0.75 : 1,
        },
      ]}
    >
      <Globe size={theme.sizing.iconSize.xs} color={theme.colors.textSecondary} />
      <AppText variant="label" color="textPrimary" align="center" numberOfLines={1}>
        {t('auth.languageToggle')}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
