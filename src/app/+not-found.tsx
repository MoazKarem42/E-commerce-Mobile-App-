import { Link } from 'expo-router';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';
import { ROUTES } from '@/navigation/routes';

export default function NotFoundScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  return (
    <ScreenContainer scroll={false}>
      <View style={[styles.container, { gap: theme.spacing.md }]}>
        <AppText variant="display" color="accent" align="center">
          404
        </AppText>
        <AppText variant="h2" align="center">
          {t('common.notFoundTitle')}
        </AppText>
        <AppText variant="bodySmall" color="textSecondary" align="center">
          {t('common.notFoundMessage')}
        </AppText>
        <Link href={ROUTES.HOME} asChild>
          <AppButton label={t('common.goHome')} />
        </Link>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
