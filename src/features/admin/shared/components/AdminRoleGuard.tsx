import { Redirect, useRouter } from 'expo-router';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { AppButton } from '@/components/ui/AppButton';
import { useCurrentUserQuery } from '@/features/auth';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ROUTES } from '@/navigation/routes';
import { useAuthSession } from '@/navigation/useAuthSession';

import { isAdminRole } from '../utils/admin-role';

export interface AdminRoleGuardProps {
  children: React.ReactNode;
}

export function AdminRoleGuard({ children }: AdminRoleGuardProps) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const router = useRouter();
  const { isAuthenticated, isHydrating } = useAuthSession();
  const currentUserQuery = useCurrentUserQuery({ enabled: isAuthenticated });

  if (isHydrating) {
    return (
      <View style={[styles.centered, { backgroundColor: theme.colors.background }]}>
        <LoadingState message={t('admin.guard.checkingAccess')} />
      </View>
    );
  }

  if (!isAuthenticated) {
    return <Redirect href={ROUTES.AUTH_LOGIN} />;
  }

  if (currentUserQuery.isPending) {
    return (
      <View style={[styles.centered, { backgroundColor: theme.colors.background }]}>
        <LoadingState message={t('admin.guard.checkingAccess')} />
      </View>
    );
  }

  if (currentUserQuery.isError) {
    return (
      <View
        style={[
          styles.centered,
          {
            backgroundColor: theme.colors.background,
            paddingHorizontal: theme.spacing.screenPadding,
            gap: theme.spacing.md,
          },
        ]}
      >
        <ErrorState
          error={currentUserQuery.error}
          onRetry={() => {
            void currentUserQuery.refetch();
          }}
        />
        <AppButton
          label={t('admin.guard.goToStore')}
          variant="secondary"
          fullWidth
          onPress={() => router.replace(ROUTES.HOME)}
        />
      </View>
    );
  }

  if (!isAdminRole(currentUserQuery.data?.role)) {
    return <Redirect href={ROUTES.HOME} />;
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
