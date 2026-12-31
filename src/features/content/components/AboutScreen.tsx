import { Image } from 'expo-image';
import { Info } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { AppBadge } from '@/components/ui/AppBadge';
import { AppButton } from '@/components/ui/AppButton';
import { AppSurface } from '@/components/ui/AppSurface';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import brandLogo from '../../../../assets/brand-logo.png';
import { useAboutScreen } from '../hooks/useAboutScreen';
import { ContentSkeleton } from './ContentSkeleton';
import { StoreInfoCard } from './StoreInfoCard';

export function AboutScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const {
    sections,
    settings,
    isInitialLoading,
    isErrorState,
    isEmpty,
    error,
    errorMessage,
    isSettingsLoading,
    isSettingsError,
    settingsError,
    isRefreshing,
    handlers,
  } = useAboutScreen();

  return (
    <ScreenContainer scroll={false} padded={false} backgroundVariant="secondary">
      <ScreenHeader
        variant="stack"
        showBack
        title={t('content.about.title')}
        onBackPress={handlers.handleBack}
      />

      {isInitialLoading ? (
        <ContentSkeleton variant="about" />
      ) : isErrorState ? (
        <View
          style={[
            styles.flexOne,
            {
              paddingHorizontal: theme.spacing.screenPadding,
              paddingTop: theme.spacing.xl,
            },
          ]}
        >
          <ErrorState
            error={error}
            title={t('content.about.errorTitle')}
            description={errorMessage}
            onRetry={handlers.handleRetryAbout}
          />
        </View>
      ) : isEmpty ? (
        <View style={[styles.centeredState, { paddingHorizontal: theme.spacing.screenPadding }]}>
          <EmptyState
            icon={Info}
            title={t('content.about.emptyTitle')}
            description={t('content.about.emptySubtitle')}
          />
        </View>
      ) : (
        <ScrollView
          style={styles.flexOne}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingHorizontal: theme.spacing.screenPadding,
              paddingTop: theme.spacing.lg,
              paddingBottom: theme.spacing.xxxl,
              gap: theme.spacing.lg,
            },
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={() => void handlers.handleRefresh()}
              tintColor={theme.colors.accentBrand}
              colors={[theme.colors.accentBrand]}
            />
          }
        >
          <AppSurface variant="elevated" radius="card" padding="lg">
            <View style={[styles.heroBlock, { gap: theme.spacing.sm }]}>
              <Image
                source={brandLogo}
                contentFit="contain"
                style={styles.heroLogo}
                accessibilityLabel={t('app.name')}
              />
              <AppBadge label={t('app.name')} tone="brandSubtle" />
              <AppText variant="subheading" color="textPrimary" align="center">
                {t('content.about.heroTagline')}
              </AppText>
            </View>
          </AppSurface>

          <View style={{ gap: theme.spacing.listGap }}>
            {sections.map((section) => (
              <AppSurface key={section._id} variant="card" radius="card" padding="lg">
                <View style={{ gap: theme.spacing.sm }}>
                  <AppText variant="subheading" color="textPrimary">
                    {section.title}
                  </AppText>
                  <AppText variant="body" color="textSecondary">
                    {section.description}
                  </AppText>
                </View>
              </AppSurface>
            ))}
          </View>

          <StoreInfoCard
            title={t('content.about.storeInfoTitle')}
            settings={settings}
            isLoading={isSettingsLoading}
            isError={isSettingsError}
            error={settingsError}
            onRetry={handlers.handleRetrySettings}
            onEmailPress={handlers.handleEmailPress}
            onPhonePress={handlers.handlePhonePress}
          />

          <AppSurface variant="card" radius="card" padding="lg">
            <View style={{ gap: theme.spacing.md }}>
              <View style={{ gap: theme.spacing.xs }}>
                <AppText variant="subheading" color="textPrimary">
                  {t('content.about.needHelpTitle')}
                </AppText>
                <AppText variant="bodySmall" color="textSecondary">
                  {t('content.about.needHelpSubtitle')}
                </AppText>
              </View>

              <View style={{ gap: theme.spacing.sm }}>
                <AppButton
                  label={t('content.about.contactSupportCta')}
                  variant="primary"
                  size="md"
                  fullWidth
                  onPress={handlers.handleContactSupport}
                />
                <AppButton
                  label={t('content.about.viewFaqsCta')}
                  variant="secondary"
                  size="md"
                  fullWidth
                  onPress={handlers.handleViewFaqs}
                />
              </View>
            </View>
          </AppSurface>
        </ScrollView>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flexOne: {
    flex: 1,
  },
  centeredState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    flexGrow: 1,
  },
  heroBlock: {
    alignItems: 'center',
  },
  heroLogo: {
    width: 140,
    height: 140,
  },
});
