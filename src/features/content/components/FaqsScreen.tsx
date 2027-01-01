import { HelpCircle } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { SearchInput } from '@/components/forms/SearchInput';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { AppButton } from '@/components/ui/AppButton';
import { AppSurface } from '@/components/ui/AppSurface';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { useFaqsScreen } from '../hooks/useFaqsScreen';
import { ContentSkeleton } from './ContentSkeleton';
import { FaqAccordionItem } from './FaqAccordionItem';

export function FaqsScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const {
    faqs,
    searchQuery,
    hasSearch,
    expandedId,
    isInitialLoading,
    isErrorState,
    isEmpty,
    isRefreshing,
    error,
    errorMessage,
    handlers,
  } = useFaqsScreen();

  return (
    <ScreenContainer
      scroll={false}
      padded={false}
      backgroundVariant="primary"
      edges={['top', 'bottom', 'left', 'right']}
    >
      <ScreenHeader
        variant="stack"
        showBack
        title={t('content.faqs.title')}
        onBackPress={handlers.handleBack}
      />

      <View
        style={{
          paddingHorizontal: theme.spacing.screenPadding,
          paddingTop: theme.spacing.md,
          paddingBottom: theme.spacing.sm,
          gap: theme.spacing.sm,
        }}
      >
        <AppText variant="bodySmall" color="textSecondary">
          {t('content.faqs.subtitle')}
        </AppText>

        <SearchInput
          value={searchQuery}
          onChangeText={handlers.handleSearchChange}
          onClear={handlers.handleClearSearch}
          placeholder={t('content.faqs.searchPlaceholder')}
          clearAccessibilityLabel={t('components.clearSearch')}
        />
      </View>

      {isInitialLoading ? (
        <ContentSkeleton variant="faqs" />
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
            title={t('content.faqs.errorTitle')}
            description={errorMessage}
            onRetry={handlers.handleRetry}
          />
        </View>
      ) : (
        <ScrollView
          style={styles.flexOne}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingHorizontal: theme.spacing.screenPadding,
              paddingTop: theme.spacing.sm,
              paddingBottom: theme.spacing.xxxl,
              gap: theme.spacing.lg,
            },
          ]}
          keyboardShouldPersistTaps="handled"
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
          {isEmpty ? (
            <View style={{ paddingTop: theme.spacing.xl }}>
              <EmptyState
                icon={HelpCircle}
                title={
                  hasSearch ? t('content.faqs.emptySearchTitle') : t('content.faqs.emptyTitle')
                }
                description={
                  hasSearch
                    ? t('content.faqs.emptySearchSubtitle')
                    : t('content.faqs.emptySubtitle')
                }
                actionLabel={hasSearch ? t('content.faqs.clearSearch') : undefined}
                onAction={hasSearch ? handlers.handleClearSearch : undefined}
              />
            </View>
          ) : (
            <View style={{ gap: theme.spacing.listGap }}>
              {faqs.map((faq) => (
                <FaqAccordionItem
                  key={faq._id}
                  question={faq.question}
                  answer={faq.answer}
                  expanded={expandedId === faq._id}
                  onToggle={() => handlers.handleToggleItem(faq._id)}
                />
              ))}
            </View>
          )}

          <AppSurface variant="card" radius="card" padding="lg">
            <View style={{ gap: theme.spacing.md }}>
              <View style={{ gap: theme.spacing.xs }}>
                <AppText variant="subheading" color="textPrimary">
                  {t('content.faqs.stillNeedHelpTitle')}
                </AppText>
                <AppText variant="bodySmall" color="textSecondary">
                  {t('content.faqs.stillNeedHelpSubtitle')}
                </AppText>
              </View>

              <AppButton
                label={t('content.faqs.contactSupportCta')}
                variant="primary"
                size="md"
                fullWidth
                onPress={handlers.handleContactSupport}
              />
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
  scrollContent: {
    flexGrow: 1,
  },
});
