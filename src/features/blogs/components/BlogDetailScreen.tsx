import { BookOpen } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppImage } from '@/components/common/AppImage';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { AppAvatar } from '@/components/ui/AppAvatar';
import { AppDivider } from '@/components/ui/AppDivider';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import { BLOGS_LAYOUT } from '../constants';
import { useBlogDetailScreen } from '../hooks/useBlogDetailScreen';
import { BlogDetailSkeleton } from './BlogDetailSkeleton';

export function BlogDetailScreen() {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();
  const { t } = useTranslation();

  const {
    article,
    authorName,
    authorLabel,
    authorAvatar,
    formattedDate,
    heroImageUri,
    isInitialLoading,
    isNotFound,
    isErrorState,
    error,
    errorMessage,
    handlers,
  } = useBlogDetailScreen();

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
        title={t('blogs.detailTitle')}
        onBackPress={handlers.handleBack}
      />

      {isInitialLoading ? (
        <BlogDetailSkeleton />
      ) : isNotFound ? (
        <View style={[styles.centeredState, { paddingHorizontal: theme.spacing.screenPadding }]}>
          <EmptyState
            icon={BookOpen}
            title={t('blogs.notFoundTitle')}
            description={t('blogs.notFoundSubtitle')}
            actionLabel={t('blogs.backToBlogs')}
            actionVariant="primary"
            onAction={handlers.handleBackToBlogs}
          />
        </View>
      ) : isErrorState || !article ? (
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
            title={t('blogs.errorTitle')}
            description={errorMessage}
            retryLabel={t('blogs.retry')}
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
              paddingTop: theme.spacing.lg,
              paddingBottom: theme.spacing.xxxl + theme.spacing.sm,
              gap: theme.spacing.md,
            },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {article.category ? (
            <AppText variant="overline" color="accentText">
              {article.category}
            </AppText>
          ) : null}

          <AppText variant="screenTitle" color="textPrimary">
            {article.title}
          </AppText>

          <View
            style={[
              styles.authorRow,
              {
                flexDirection: rowDirection,
                gap: theme.spacing.sm,
              },
            ]}
          >
            <AppAvatar source={authorAvatar} name={authorName} size="sm" bordered />
            <View style={[styles.authorMeta, { gap: theme.spacing.xxs }]}>
              {authorLabel ? (
                <AppText variant="label" color="textPrimary" numberOfLines={1}>
                  {authorLabel}
                </AppText>
              ) : null}
              {formattedDate ? (
                <AppText variant="caption" color="textMuted" numberOfLines={1}>
                  {formattedDate}
                </AppText>
              ) : null}
            </View>
          </View>

          <AppDivider />

          {heroImageUri ? (
            <View
              style={[
                styles.heroWrapper,
                {
                  borderRadius: theme.radius.card,
                  borderColor: theme.colors.border,
                  borderWidth: theme.sizing.borderWidth,
                  backgroundColor: theme.colors.surfaceControl,
                },
              ]}
            >
              <AppImage
                source={{ uri: heroImageUri }}
                contentFit="cover"
                radius="card"
                fallbackIcon={BookOpen}
                fallbackIconSize={theme.sizing.iconSize.xxl}
                style={styles.heroImage}
              />
            </View>
          ) : null}

          <AppText variant="bodyLarge" color="textSecondary">
            {article.description}
          </AppText>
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
  authorRow: {
    alignItems: 'center',
  },
  authorMeta: {
    flex: 1,
  },
  heroWrapper: {
    width: '100%',
    height: BLOGS_LAYOUT.DETAIL_HERO_HEIGHT,
    overflow: 'hidden',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
});
