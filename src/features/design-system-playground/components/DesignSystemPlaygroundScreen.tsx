import { router } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { SegmentedControl } from '@/components/forms';
import { ScreenHeader } from '@/components/layout';
import { AppSurface, AppText, FilterChip } from '@/components/ui';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { ScreenContainer } from '@/layouts/ScreenContainer';
import { ROUTES } from '@/navigation/routes';
import type { AppLanguage, ThemeMode } from '@/types/common';

import { CommerceSection } from './CommerceSection';
import { FeedbackSection } from './FeedbackSection';
import { FormsSection } from './FormsSection';
import { LayoutNavigationSection } from './LayoutNavigationSection';
import { TokensSection } from './TokensSection';
import { UiFoundationSection } from './UiFoundationSection';

type PlaygroundCategory = 'all' | 'tokens' | 'ui' | 'forms' | 'commerce' | 'feedback' | 'layout';

export function DesignSystemPlaygroundScreen() {
  const { theme, themeMode, setThemeMode } = useAppTheme();
  const { language, changeLanguage } = useDirection();
  const isAr = language === 'ar';

  const [activeCategory, setActiveCategory] = useState<PlaygroundCategory>('all');

  const categories: { id: PlaygroundCategory; label: string }[] = [
    { id: 'all', label: isAr ? 'الكل' : 'All' },
    { id: 'tokens', label: isAr ? 'الرموز' : 'Tokens' },
    { id: 'ui', label: isAr ? 'الأساسية' : 'UI' },
    { id: 'forms', label: isAr ? 'النماذج' : 'Forms' },
    { id: 'commerce', label: isAr ? 'المتجر' : 'Commerce' },
    { id: 'feedback', label: isAr ? 'التنبيهات' : 'Feedback' },
    { id: 'layout', label: isAr ? 'التخطيط' : 'Layout' },
  ];

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.HOME);
  };

  const showSection = (category: Exclude<PlaygroundCategory, 'all'>) =>
    activeCategory === 'all' || activeCategory === category;

  return (
    <ScreenContainer scroll={false} padded={false} backgroundVariant="primary">
      <ScreenHeader
        variant="stack"
        title={isAr ? 'نظام تصميم زد لاين ستور' : 'Z Line Store Design System'}
        subtitle={isAr ? 'معرض التطوير فقط' : 'Dev-only playground'}
        showBack
        onBackPress={handleBack}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          {
            paddingHorizontal: theme.spacing.screenPadding,
            paddingTop: theme.spacing.md,
            paddingBottom: theme.spacing.xxxl,
            gap: theme.spacing.lg,
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <AppSurface variant="card" padding="md" style={{ gap: theme.spacing.md }}>
          <View style={{ gap: theme.spacing.xs }}>
            <AppText variant="overline" color="textMuted">
              {isAr ? 'المظهر' : 'Theme'}
            </AppText>
            <SegmentedControl<ThemeMode>
              value={themeMode}
              onChange={(mode) => {
                void setThemeMode(mode);
              }}
              options={[
                { value: 'dark', label: isAr ? 'داكن' : 'Dark' },
                { value: 'light', label: isAr ? 'فاتح' : 'Light' },
              ]}
            />
          </View>

          <View style={{ gap: theme.spacing.xs }}>
            <AppText variant="overline" color="textMuted">
              {isAr ? 'اللغة والاتجاه' : 'Language & Direction'}
            </AppText>
            <SegmentedControl<AppLanguage>
              value={language}
              onChange={(nextLanguage) => {
                void changeLanguage(nextLanguage);
              }}
              options={[
                { value: 'en', label: 'English LTR' },
                { value: 'ar', label: 'العربية RTL' },
              ]}
            />
          </View>
        </AppSurface>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[styles.chipBar, { gap: theme.spacing.sm }]}
        >
          {categories.map((category) => (
            <FilterChip
              key={category.id}
              label={category.label}
              selected={activeCategory === category.id}
              onPress={() => setActiveCategory(category.id)}
            />
          ))}
        </ScrollView>

        {showSection('tokens') ? <TokensSection /> : null}
        {showSection('ui') ? <UiFoundationSection /> : null}
        {showSection('forms') ? <FormsSection /> : null}
        {showSection('commerce') ? <CommerceSection /> : null}
        {showSection('feedback') ? <FeedbackSection /> : null}
        {showSection('layout') ? <LayoutNavigationSection /> : null}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
  },
  chipBar: {
    alignItems: 'center',
  },
});
