import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { AppBadge } from '@/components/ui/AppBadge';
import { AppButton } from '@/components/ui/AppButton';
import { AppSurface } from '@/components/ui/AppSurface';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { useLegalDocumentScreen } from '../hooks/useLegalDocumentScreen';
import type { LegalDocumentType } from '../types';

export interface LegalDocumentScreenProps {
  type: LegalDocumentType;
}

export function LegalDocumentScreen({ type }: LegalDocumentScreenProps) {
  const { theme } = useAppTheme();
  const { title, lastUpdated, sections, questionsFooter, contactUsCta, handlers } =
    useLegalDocumentScreen(type);

  return (
    <ScreenContainer
      scroll={false}
      padded={false}
      backgroundVariant="primary"
      edges={['top', 'bottom', 'left', 'right']}
    >
      <ScreenHeader variant="stack" showBack title={title} onBackPress={handlers.handleBack} />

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
      >
        <AppBadge label={lastUpdated} tone="neutral" />

        <View style={{ gap: theme.spacing.listGap }}>
          {sections.map((section) => (
            <AppSurface key={section.key} variant="card" radius="card" padding="lg">
              <View style={{ gap: theme.spacing.sm }}>
                <AppText variant="subheading" color="textPrimary">
                  {section.title}
                </AppText>
                <AppText variant="body" color="textSecondary">
                  {section.body}
                </AppText>
              </View>
            </AppSurface>
          ))}
        </View>

        <AppSurface variant="card" radius="card" padding="lg">
          <View style={{ gap: theme.spacing.md }}>
            <AppText variant="bodySmall" color="textSecondary">
              {questionsFooter}
            </AppText>
            <AppButton
              label={contactUsCta}
              variant="secondary"
              size="md"
              fullWidth
              onPress={handlers.handleContactSupport}
            />
          </View>
        </AppSurface>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flexOne: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
});
