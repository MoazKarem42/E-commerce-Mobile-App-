import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { ErrorState } from '@/components/feedback/ErrorState';
import { Skeleton } from '@/components/feedback/Skeleton';
import { SectionHeader } from '@/components/layout/SectionHeader';
import { AppSurface } from '@/components/ui/AppSurface';
import type { BlogDto } from '@/features/blogs';
import { useAppTheme } from '@/hooks/useAppTheme';

import { HOME_LAYOUT } from '../constants';
import { JournalArticleCard } from './JournalArticleCard';

const JOURNAL_SHIMMER_INDICES = [0, 1];

export interface HomeJournalSectionProps {
  title: string;
  actionLabel: string;
  onActionPress: () => void;
  blogs: readonly BlogDto[];
  isPending: boolean;
  isError: boolean;
  error?: unknown;
  onRetry: () => void;
  retryLabel: string;
  errorTitle: string;
  formatDate: (isoDate: string) => string;
  onBlogPress: (blog: BlogDto) => void;
}

export function HomeJournalSection({
  title,
  actionLabel,
  onActionPress,
  blogs,
  isPending,
  isError,
  error,
  onRetry,
  retryLabel,
  errorTitle,
  formatDate,
  onBlogPress,
}: HomeJournalSectionProps) {
  const { theme } = useAppTheme();

  if (!isPending && !isError && blogs.length === 0) {
    return null;
  }

  const sectionPaddingStyle = { paddingHorizontal: theme.spacing.screenPadding };
  const horizontalListStyle = {
    paddingHorizontal: theme.spacing.screenPadding,
    gap: theme.spacing.md,
  };

  return (
    <View style={{ gap: theme.spacing.md }}>
      <SectionHeader
        size="lg"
        title={title}
        actionLabel={actionLabel}
        onActionPress={onActionPress}
        style={sectionPaddingStyle}
      />

      {isPending ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={horizontalListStyle}
          decelerationRate="fast"
        >
          {JOURNAL_SHIMMER_INDICES.map((item) => (
            <AppSurface
              key={item}
              variant="card"
              radius="card"
              padding="none"
              style={styles.journalCard}
            >
              <Skeleton width="100%" height={HOME_LAYOUT.JOURNAL_IMAGE_HEIGHT} radius="none" />
              <View style={{ padding: theme.spacing.cardPadding, gap: theme.spacing.xs }}>
                <Skeleton width="35%" height={12} radius="xs" />
                <Skeleton width="90%" height={16} radius="xs" />
                <Skeleton width="55%" height={12} radius="xs" />
              </View>
            </AppSurface>
          ))}
        </ScrollView>
      ) : isError ? (
        <View style={sectionPaddingStyle}>
          <ErrorState
            compact
            error={error}
            title={errorTitle}
            onRetry={onRetry}
            retryLabel={retryLabel}
          />
        </View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={horizontalListStyle}
          decelerationRate="fast"
        >
          {blogs.map((blog) => (
            <JournalArticleCard
              key={blog._id}
              title={blog.title}
              category={blog.category}
              authorName={blog.author.name}
              formattedDate={formatDate(blog.createdAt)}
              imageUri={blog.image}
              onPress={() => onBlogPress(blog)}
              style={styles.journalCard}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  journalCard: {
    width: HOME_LAYOUT.JOURNAL_CARD_WIDTH,
    overflow: 'hidden',
  },
});
