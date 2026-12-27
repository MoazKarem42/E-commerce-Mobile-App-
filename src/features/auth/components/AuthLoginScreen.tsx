import { AlertOctagon, LogIn, LogOut, ShieldCheck, UserCheck } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { ScreenContainer } from '@/layouts/ScreenContainer';
import { ROUTES } from '@/navigation/routes';
import { useAuthSession } from '@/navigation/useAuthSession';

export function AuthLoginScreen() {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();
  const { t } = useTranslation();
  const { isAuthenticated, isDeactivated, deactivationMessage, establishSession, logoutLocally } =
    useAuthSession();

  const handleSimulateDevSignIn = async () => {
    await establishSession('dev-foundation-demo-jwt-placeholder');
    router.replace(ROUTES.HOME);
  };

  const handleSignOut = async () => {
    await logoutLocally();
  };

  const handleContinueAsGuest = () => {
    router.replace(ROUTES.HOME);
  };

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <StatusBadge
          label={isAuthenticated ? t('common.authenticated') : t('common.guest')}
          tone={isAuthenticated ? 'success' : 'accent'}
        />
        <AppText variant="h1">{t('auth.loginTitle')}</AppText>
        <AppText variant="bodySmall" color="textSecondary">
          {t('auth.loginSubtitle')}
        </AppText>
      </View>

      {isDeactivated ? (
        <AppCard
          variant="elevated"
          style={{
            borderColor: theme.colors.error,
            backgroundColor: theme.colors.errorSoft,
            gap: theme.spacing.sm,
          }}
        >
          <View style={[styles.row, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
            <AlertOctagon size={theme.iconSizes.md} color={theme.colors.error} />
            <AppText variant="title" color="error">
              {t('auth.deactivatedBannerTitle')}
            </AppText>
          </View>
          <AppText variant="bodySmall" color="textPrimary">
            {deactivationMessage ?? t('auth.deactivatedBannerBody')}
          </AppText>
        </AppCard>
      ) : null}

      <AppCard variant="surface" style={{ gap: theme.spacing.md }}>
        <View style={[styles.row, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
          <ShieldCheck size={theme.iconSizes.md} color={theme.colors.accent} />
          <AppText variant="title">{t('app.name')}</AppText>
        </View>

        <View style={{ gap: theme.spacing.sm }}>
          {!isAuthenticated ? (
            <AppButton
              label={t('auth.simulateSignIn')}
              leftIcon={<LogIn size={theme.iconSizes.sm} color={theme.colors.accentForeground} />}
              onPress={handleSimulateDevSignIn}
              fullWidth
            />
          ) : (
            <AppButton
              label={t('auth.signOut')}
              variant="danger"
              leftIcon={<LogOut size={theme.iconSizes.sm} color={theme.colors.error} />}
              onPress={handleSignOut}
              fullWidth
            />
          )}

          <AppButton
            label={t('auth.continueAsGuest')}
            variant="outline"
            leftIcon={<UserCheck size={theme.iconSizes.sm} color={theme.colors.textPrimary} />}
            onPress={handleContinueAsGuest}
            fullWidth
          />
        </View>
      </AppCard>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 8,
  },
  row: {
    alignItems: 'center',
  },
});
