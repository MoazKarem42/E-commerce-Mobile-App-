import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { LoadingIndicator } from '@/components/feedback/LoadingIndicator';
import { DEFAULT_PAGE_LIMIT } from '@/constants/pagination';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

import { AppButton } from './AppButton';
import { AppText } from './AppText';

export interface PaginationProps {
  page: number;
  totalPages?: number;
  totalItems?: number;
  pageSize?: number;
  hasNextPage?: boolean;
  hasPreviousPage?: boolean;
  isLoading?: boolean;
  onPageChange: (nextPage: number) => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function Pagination({
  page,
  totalPages,
  totalItems,
  pageSize = DEFAULT_PAGE_LIMIT,
  hasNextPage,
  hasPreviousPage,
  isLoading = false,
  onPageChange,
  style,
  testID,
}: PaginationProps) {
  const { theme } = useAppTheme();
  const { iconMirrorStyle } = useDirection();
  const { t } = useTranslation();

  const resolvedHasNext = totalPages !== undefined ? page < totalPages : Boolean(hasNextPage);
  const resolvedHasPrev = hasPreviousPage ?? page > 1;

  if (totalItems === 0) {
    return null;
  }

  if (totalPages !== undefined && totalPages <= 1 && page === 1) {
    return null;
  }

  if (totalPages === undefined && page === 1 && !resolvedHasNext) {
    return null;
  }

  const canPrev = resolvedHasPrev && !isLoading;
  const canNext = resolvedHasNext && !isLoading;

  const summaryLabel = (() => {
    if (totalItems !== undefined && totalItems > 0) {
      const start = (page - 1) * pageSize + 1;
      const end = Math.min(page * pageSize, totalItems);
      return t('common.pagination.showingRange', { start, end, total: totalItems });
    }
    if (totalPages !== undefined && totalPages > 0) {
      return t('common.pagination.pageOf', { page, totalPages });
    }
    return t('common.pagination.pageOnly', { page });
  })();

  const compactLabel =
    totalPages !== undefined && totalPages > 0
      ? t('common.pagination.pageCompact', { page, totalPages })
      : t('common.pagination.pageOnly', { page });

  const handlePrev = () => {
    if (canPrev) {
      onPageChange(Math.max(1, page - 1));
    }
  };

  const handleNext = () => {
    if (canNext) {
      onPageChange(page + 1);
    }
  };

  return (
    <View
      testID={testID}
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          borderTopWidth: theme.sizing.borderWidth,
          paddingHorizontal: theme.spacing.screenPadding,
          paddingVertical: theme.spacing.md,
          gap: theme.spacing.sm,
        },
        style,
      ]}
    >
      <View style={styles.metaRow}>
        <AppText variant="caption" color="textSecondary" tabularNums numberOfLines={1}>
          {summaryLabel}
        </AppText>
        {isLoading ? <LoadingIndicator size="sm" /> : null}
      </View>

      <View style={[styles.controlsRow, { gap: theme.spacing.sm }]}>
        <AppButton
          label={t('common.pagination.previous')}
          variant="secondary"
          size="sm"
          disabled={!canPrev}
          onPress={handlePrev}
          startIcon={
            <View style={iconMirrorStyle}>
              <ChevronLeft
                size={theme.sizing.iconSize.sm}
                color={canPrev ? theme.colors.textPrimary : theme.colors.textMuted}
              />
            </View>
          }
          style={styles.navButton}
        />

        <View
          style={[
            styles.pagePill,
            {
              backgroundColor: theme.colors.surfaceControl,
              borderColor: theme.colors.border,
              borderWidth: theme.sizing.borderWidth,
              borderRadius: theme.radius.pill,
              paddingHorizontal: theme.spacing.md,
              paddingVertical: theme.spacing.xs,
              minHeight: theme.sizing.buttonHeight.sm,
              opacity: isLoading ? 0.6 : 1,
            },
          ]}
        >
          <AppText variant="label" color="textPrimary" tabularNums numberOfLines={1}>
            {compactLabel}
          </AppText>
        </View>

        <AppButton
          label={t('common.pagination.next')}
          variant="secondary"
          size="sm"
          disabled={!canNext}
          onPress={handleNext}
          endIcon={
            <View style={iconMirrorStyle}>
              <ChevronRight
                size={theme.sizing.iconSize.sm}
                color={canNext ? theme.colors.textPrimary : theme.colors.textMuted}
              />
            </View>
          }
          style={styles.navButton}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navButton: {
    flexShrink: 0,
  },
  pagePill: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
