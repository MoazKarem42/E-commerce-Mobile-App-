import React from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';

import { SegmentedControl } from '@/components/forms/SegmentedControl';
import { ListGroup } from '@/components/layout/ListGroup';
import { ListRow } from '@/components/layout/ListRow';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { AdminHeader } from '@/features/admin/shared';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { useAdminAppSettingsScreen } from '../hooks';

export function AdminAppSettingsScreen() {
  const { theme } = useAppTheme();
  const { textAlignEnd } = useDirection();
  const { t } = useTranslation();
  const {
    themeMode,
    themeOptions,
    language,
    languageOptions,
    appName,
    appVersion,
    environmentValue,
    roleLabel,
    roleTone,
    handlers,
  } = useAdminAppSettingsScreen();

  return (
    <ScreenContainer
      scroll={false}
      padded={false}
      backgroundVariant="primary"
      edges={['bottom', 'left', 'right']}
    >
      <AdminHeader
        variant="subpage"
        title={t('admin.settings.app.title')}
        onBackPress={handlers.onBack}
      />

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: theme.spacing.screenPadding,
          gap: theme.spacing.section,
          paddingTop: theme.spacing.lg,
          paddingBottom: theme.spacing.xxxl,
        }}
      >
        <View style={{ gap: theme.spacing.sm }}>
          <AppText
            variant="overline"
            color="textMuted"
            style={{ paddingHorizontal: theme.spacing.xs }}
          >
            {t('admin.settings.app.appearanceTitle')}
          </AppText>
          <AppCard variant="surface" padding="md" bordered>
            <SegmentedControl
              options={themeOptions}
              value={themeMode}
              onChange={handlers.onThemeModeChange}
            />
          </AppCard>
        </View>

        <View style={{ gap: theme.spacing.sm }}>
          <AppText
            variant="overline"
            color="textMuted"
            style={{ paddingHorizontal: theme.spacing.xs }}
          >
            {t('admin.settings.app.languageTitle')}
          </AppText>
          <AppCard variant="surface" padding="md" bordered>
            <SegmentedControl
              options={languageOptions}
              value={language}
              onChange={handlers.onLanguageChange}
            />
          </AppCard>
        </View>

        <ListGroup title={t('admin.settings.app.appInfoTitle')}>
          <ListRow
            variant="keyValue"
            title={t('admin.settings.app.appName')}
            value={appName}
            showChevron={false}
          />
          <ListRow
            variant="keyValue"
            title={t('admin.settings.app.appVersion')}
            value={appVersion}
            valueTone="muted"
            showChevron={false}
          />
          <ListRow
            variant="keyValue"
            title={t('admin.settings.app.environment')}
            trailing={
              <AppText
                variant="bodySmall"
                color="textSecondary"
                numberOfLines={1}
                style={[styles.ltrValue, { textAlign: textAlignEnd }]}
              >
                {environmentValue}
              </AppText>
            }
            showChevron={false}
          />
          <ListRow
            variant="keyValue"
            title={t('admin.settings.app.currentRole')}
            trailing={<StatusBadge label={roleLabel} tone={roleTone} />}
            showChevron={false}
          />
        </ListGroup>

        <AppButton
          label={t('admin.settings.app.switchToStore')}
          variant="secondary"
          size="lg"
          fullWidth
          onPress={handlers.onSwitchToStore}
        />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  ltrValue: {
    writingDirection: 'ltr',
    flexShrink: 1,
    maxWidth: '62%',
  },
});
