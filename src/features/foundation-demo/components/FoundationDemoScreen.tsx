import { router } from 'expo-router';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Compass,
  Globe,
  Layers,
  Lock,
  Moon,
  Palette,
  RefreshCw,
  Shield,
  Sun,
  Wifi,
  WifiOff,
} from 'lucide-react-native';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { useToast } from '@/hooks/useToast';
import { ScreenContainer } from '@/layouts/ScreenContainer';
import { ROUTES } from '@/navigation/routes';
import { useAuthSession } from '@/navigation/useAuthSession';
import { env } from '@/utils/env';
import { formatTimestamp } from '@/utils/format';

import { useFoundationDiagnostic } from '../hooks/useFoundationDiagnostic';
import type { DiagnosticScenario } from '../types/diagnostic.types';

export function FoundationDemoScreen() {
  const { theme, themeMode, toggleTheme } = useAppTheme();
  const { language, direction, isRTL, rowDirection, changeLanguage } = useDirection();
  const { isOnline } = useNetworkStatus();
  const { notify } = useToast();
  const { t } = useTranslation();
  const { isAuthenticated, status: authStatus, establishSession, logoutLocally } = useAuthSession();

  const [scenario, setScenario] = useState<DiagnosticScenario>('success');
  const diagnosticQuery = useFoundationDiagnostic(scenario);

  const DirectionalArrow = isRTL ? ArrowLeft : ArrowRight;

  const handleToggleLanguage = async () => {
    await changeLanguage(language === 'en' ? 'ar' : 'en');
  };

  const handleToggleDevSession = async () => {
    if (isAuthenticated) {
      await logoutLocally();
    } else {
      await establishSession('dev-foundation-demo-jwt-placeholder');
    }
  };

  const handleTriggerToast = () => {
    notify(t('demo.toastSample'), {
      title: t('app.name'),
      tone: 'success',
    });
  };

  return (
    <ScreenContainer>
      {/* Header */}
      <View style={styles.headerBlock}>
        <View style={[styles.rowBetween, { flexDirection: rowDirection }]}>
          <StatusBadge label={t('demo.badge')} tone="accent" />
          <View style={[styles.inlineRow, { flexDirection: rowDirection, gap: theme.spacing.xs }]}>
            {isOnline ? (
              <Wifi size={theme.iconSizes.sm} color={theme.colors.success} />
            ) : (
              <WifiOff size={theme.iconSizes.sm} color={theme.colors.error} />
            )}
            <AppText variant="caption" color={isOnline ? 'success' : 'error'}>
              {isOnline ? t('common.online') : t('common.offline')}
            </AppText>
          </View>
        </View>

        <AppText variant="h1">{t('demo.title')}</AppText>
        <AppText variant="bodySmall" color="textSecondary">
          {t('demo.subtitle')}
        </AppText>
      </View>

      {/* 1. Localization & RTL/LTR Switching */}
      <AppCard variant="surface" style={{ gap: theme.spacing.md }}>
        <View style={[styles.inlineRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
          <Globe size={theme.iconSizes.md} color={theme.colors.accent} />
          <AppText variant="title">{t('demo.sectionLanguage')}</AppText>
        </View>

        <View style={[styles.metaGrid, { flexDirection: rowDirection }]}>
          <View style={styles.metaCell}>
            <AppText variant="caption" color="textMuted">
              {t('demo.currentLanguage')}
            </AppText>
            <AppText variant="label">
              {language === 'ar' ? t('common.arabic') : t('common.english')}
            </AppText>
          </View>
          <View style={styles.metaCell}>
            <AppText variant="caption" color="textMuted">
              {t('demo.layoutDirection')}
            </AppText>
            <AppText variant="label">{direction.toUpperCase()}</AppText>
          </View>
        </View>

        {/* Visible RTL/LTR layout preview */}
        <AppCard variant="elevated" padding="md" style={{ gap: theme.spacing.xs }}>
          <AppText variant="caption" color="textMuted">
            {t('demo.directionPreviewTitle')}
          </AppText>
          <View style={[styles.rowBetween, { flexDirection: rowDirection }]}>
            <StatusBadge label={t('demo.directionPreviewStart')} tone="accent" />
            <DirectionalArrow size={theme.iconSizes.md} color={theme.colors.accent} />
            <StatusBadge label={t('demo.directionPreviewEnd')} tone="neutral" />
          </View>
        </AppCard>

        <AppButton
          label={language === 'en' ? t('demo.switchToArabic') : t('demo.switchToEnglish')}
          onPress={handleToggleLanguage}
          fullWidth
        />

        <AppText variant="caption" color="textMuted">
          {t('demo.rtlHint')}
        </AppText>
      </AppCard>

      {/* 2. Redux Toolkit Client State + Theme Tokens */}
      <AppCard variant="surface" style={{ gap: theme.spacing.md }}>
        <View style={[styles.inlineRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
          <Layers size={theme.iconSizes.md} color={theme.colors.accent} />
          <AppText variant="title">{t('demo.sectionRedux')}</AppText>
        </View>

        <View style={[styles.metaGrid, { flexDirection: rowDirection }]}>
          <View style={styles.metaCell}>
            <AppText variant="caption" color="textMuted">
              {t('demo.sessionStatus')}
            </AppText>
            <StatusBadge
              label={authStatus.toUpperCase()}
              tone={
                authStatus === 'authenticated'
                  ? 'success'
                  : authStatus === 'deactivated'
                    ? 'error'
                    : 'neutral'
              }
            />
          </View>
          <View style={styles.metaCell}>
            <AppText variant="caption" color="textMuted">
              {t('demo.themeMode')}
            </AppText>
            <StatusBadge label={themeMode.toUpperCase()} tone="info" />
          </View>
        </View>

        <View style={[styles.buttonGrid, { flexDirection: rowDirection }]}>
          <AppButton
            label={t('demo.toggleTheme')}
            variant="secondary"
            size="sm"
            leftIcon={
              theme.isDark ? (
                <Sun size={theme.iconSizes.sm} color={theme.colors.textPrimary} />
              ) : (
                <Moon size={theme.iconSizes.sm} color={theme.colors.textPrimary} />
              )
            }
            onPress={toggleTheme}
            style={styles.flexButton}
          />
          <AppButton
            label={t('demo.toggleDevAuth')}
            variant="outline"
            size="sm"
            leftIcon={<Shield size={theme.iconSizes.sm} color={theme.colors.textPrimary} />}
            onPress={handleToggleDevSession}
            style={styles.flexButton}
          />
        </View>

        <AppButton
          label={t('demo.showToast')}
          variant="ghost"
          size="sm"
          leftIcon={<Bell size={theme.iconSizes.sm} color={theme.colors.accent} />}
          onPress={handleTriggerToast}
          fullWidth
        />
      </AppCard>

      {/* 3. Expo Router Navigation */}
      <AppCard variant="surface" style={{ gap: theme.spacing.md }}>
        <View style={[styles.inlineRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
          <Compass size={theme.iconSizes.md} color={theme.colors.accent} />
          <AppText variant="title">{t('demo.sectionNavigation')}</AppText>
        </View>

        <View style={{ gap: theme.spacing.sm }}>
          <View style={[styles.buttonGrid, { flexDirection: rowDirection }]}>
            <AppButton
              label={t('demo.openAuth')}
              variant="secondary"
              size="sm"
              onPress={() => router.push(ROUTES.AUTH_LOGIN)}
              style={styles.flexButton}
            />
            <AppButton
              label={t('demo.openProtectedOrders')}
              variant="outline"
              size="sm"
              leftIcon={<Lock size={theme.iconSizes.xs} color={theme.colors.textPrimary} />}
              onPress={() => router.push(ROUTES.ORDERS)}
              style={styles.flexButton}
            />
          </View>

          <View style={[styles.buttonGrid, { flexDirection: rowDirection }]}>
            <AppButton
              label={t('demo.openNestedProducts')}
              variant="outline"
              size="sm"
              onPress={() => router.push(ROUTES.PRODUCTS)}
              style={styles.flexButton}
            />
            <AppButton
              label={t('demo.openNotFound')}
              variant="ghost"
              size="sm"
              onPress={() => router.push('/non-existent-route-test' as never)}
              style={styles.flexButton}
            />
          </View>
        </View>

        <AppText variant="caption" color="textMuted">
          {t('demo.protectedNote')}
        </AppText>

        {__DEV__ ? (
          <AppButton
            label={t('demo.openDesignSystem')}
            variant="primary"
            size="sm"
            startIcon={<Palette size={theme.iconSizes.sm} color={theme.colors.accentForeground} />}
            onPress={() => router.push(ROUTES.DESIGN_SYSTEM as never)}
            fullWidth
          />
        ) : null}
      </AppCard>

      {/* 4. TanStack Query + Axios Interceptors + Loading & Error States */}
      <AppCard variant="surface" style={{ gap: theme.spacing.md }}>
        <View style={[styles.rowBetween, { flexDirection: rowDirection }]}>
          <AppText variant="title">{t('demo.sectionApi')}</AppText>
          <StatusBadge
            label={env.enableDevApiMock || !env.apiBaseUrl ? 'DEV MOCK' : 'LIVE API'}
            tone={env.enableDevApiMock || !env.apiBaseUrl ? 'warning' : 'success'}
          />
        </View>

        <AppText variant="caption" color="textSecondary">
          {env.enableDevApiMock || !env.apiBaseUrl
            ? t('demo.apiSourceMock')
            : `${t('demo.apiSourceLive')}: ${env.apiBaseUrl}`}
        </AppText>

        {/* Scenario selector */}
        <View style={[styles.scenarioGrid, { flexDirection: rowDirection }]}>
          {(
            [
              { key: 'success', label: t('demo.scenarioSuccess') },
              { key: 'network', label: t('demo.scenarioNetwork') },
              { key: 'unauthorized', label: t('demo.scenarioUnauthorized') },
              { key: 'deactivated', label: t('demo.scenarioDeactivated') },
            ] as const
          ).map((item) => (
            <AppButton
              key={item.key}
              label={item.label}
              size="sm"
              variant={scenario === item.key ? 'primary' : 'secondary'}
              onPress={() => setScenario(item.key)}
              style={styles.scenarioButton}
            />
          ))}
        </View>

        {/* Query State Output */}
        {diagnosticQuery.isPending || diagnosticQuery.isFetching ? (
          <LoadingState compact message={t('demo.loadingDiagnostic')} />
        ) : diagnosticQuery.isError ? (
          <ErrorState
            error={diagnosticQuery.error}
            onRetry={() => {
              void diagnosticQuery.refetch();
            }}
          />
        ) : diagnosticQuery.data ? (
          <AppCard variant="elevated" padding="md" style={{ gap: theme.spacing.xs }}>
            <View style={[styles.rowBetween, { flexDirection: rowDirection }]}>
              <AppText variant="caption" color="textMuted">
                {t('demo.endpointLabel')}
              </AppText>
              <AppText variant="caption" color="accent">
                {diagnosticQuery.data.endpoint}
              </AppText>
            </View>

            <View style={[styles.rowBetween, { flexDirection: rowDirection }]}>
              <AppText variant="caption" color="textMuted">
                {t('demo.authHeaderAttached')}
              </AppText>
              <AppText variant="caption" color="textPrimary">
                {diagnosticQuery.data.authHeaderAttached ? t('demo.yes') : t('demo.no')}
              </AppText>
            </View>

            <View style={[styles.rowBetween, { flexDirection: rowDirection }]}>
              <AppText variant="caption" color="textMuted">
                {t('demo.lastFetched')}
              </AppText>
              <AppText variant="caption" color="textPrimary">
                {formatTimestamp(diagnosticQuery.data.checkedAt)}
              </AppText>
            </View>

            <AppText variant="caption" color="textSecondary" style={{ marginTop: 4 }}>
              {diagnosticQuery.data.note}
            </AppText>
          </AppCard>
        ) : null}

        <AppButton
          label={t('demo.refetch')}
          variant="outline"
          size="sm"
          leftIcon={<RefreshCw size={theme.iconSizes.sm} color={theme.colors.textPrimary} />}
          onPress={() => {
            void diagnosticQuery.refetch();
          }}
          fullWidth
        />
      </AppCard>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerBlock: {
    gap: 8,
  },
  rowBetween: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  inlineRow: {
    alignItems: 'center',
  },
  metaGrid: {
    gap: 12,
  },
  metaCell: {
    flex: 1,
    gap: 4,
  },
  buttonGrid: {
    gap: 8,
  },
  flexButton: {
    flex: 1,
  },
  scenarioGrid: {
    flexWrap: 'wrap',
    gap: 8,
  },
  scenarioButton: {
    flexGrow: 1,
    minWidth: '45%',
  },
});
