import { ArrowDown, ArrowUp, ChevronDown, Pencil, Trash2 } from 'lucide-react-native';
import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { AppBadge } from '@/components/ui/AppBadge';
import { AppButton } from '@/components/ui/AppButton';
import { AppDivider } from '@/components/ui/AppDivider';
import { AppSurface } from '@/components/ui/AppSurface';
import { AppText } from '@/components/ui/AppText';
import { IconButton } from '@/components/ui/IconButton';
import { useAppTheme } from '@/hooks/useAppTheme';

import type { FaqDto } from '../types';

export interface AdminFaqRowProps {
  faq: FaqDto;
  index: number;
  isFirst: boolean;
  isLast: boolean;
  expanded: boolean;
  disabled?: boolean;
  onToggleExpand: (id: string) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onEdit: (faq: FaqDto) => void;
  onDelete: (faq: FaqDto) => void;
}

export function AdminFaqRow({
  faq,
  index,
  isFirst,
  isLast,
  expanded,
  disabled = false,
  onToggleExpand,
  onMoveUp,
  onMoveDown,
  onEdit,
  onDelete,
}: AdminFaqRowProps) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  const rotation = useSharedValue(expanded ? 180 : 0);

  useEffect(() => {
    rotation.value = withTiming(expanded ? 180 : 0, {
      duration: theme.motion.durations.feedback,
    });
  }, [expanded, rotation, theme.motion.durations.feedback]);

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <AppSurface variant="card" radius="card" padding="lg" style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={() => onToggleExpand(faq._id)}
        style={({ pressed }) => [
          styles.header,
          {
            gap: theme.spacing.sm,
            opacity: pressed ? 0.8 : 1,
          },
        ]}
      >
        <View style={[styles.questionGroup, { gap: theme.spacing.xs }]}>
          <AppBadge
            label={t('admin.content.faqs.orderBadge', { order: faq.order })}
            tone="neutral"
            size="sm"
          />
          <AppText variant="title" color="textPrimary" style={styles.questionText}>
            {faq.question}
          </AppText>
        </View>

        <Animated.View style={[styles.chevronBox, chevronStyle]}>
          <ChevronDown size={theme.sizing.iconSize.md} color={theme.colors.textSecondary} />
        </Animated.View>
      </Pressable>

      {expanded ? (
        <View style={{ paddingTop: theme.spacing.md }}>
          <AppText variant="body" color="textSecondary">
            {faq.answer}
          </AppText>
        </View>
      ) : null}

      <AppDivider style={{ marginVertical: theme.spacing.md }} />

      <View style={[styles.actionsRow, { gap: theme.spacing.sm }]}>
        <View style={[styles.reorderGroup, { gap: theme.spacing.xs }]}>
          <IconButton
            icon={ArrowUp}
            variant="surface"
            size="sm"
            accessibilityLabel={t('admin.content.faqs.moveUp')}
            disabled={disabled || isFirst}
            onPress={() => onMoveUp(index)}
          />
          <IconButton
            icon={ArrowDown}
            variant="surface"
            size="sm"
            accessibilityLabel={t('admin.content.faqs.moveDown')}
            disabled={disabled || isLast}
            onPress={() => onMoveDown(index)}
          />
        </View>

        <View style={[styles.crudGroup, { gap: theme.spacing.xs }]}>
          <AppButton
            label={t('admin.common.edit')}
            variant="secondary"
            size="sm"
            disabled={disabled}
            startIcon={<Pencil size={theme.sizing.iconSize.xs} color={theme.colors.textPrimary} />}
            onPress={() => onEdit(faq)}
          />
          <AppButton
            label={t('admin.common.delete')}
            variant="destructive"
            size="sm"
            disabled={disabled}
            startIcon={
              <Trash2 size={theme.sizing.iconSize.xs} color={theme.colors.errorForeground} />
            }
            onPress={() => onDelete(faq)}
          />
        </View>
      </View>
    </AppSurface>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  questionGroup: {
    flex: 1,
    alignItems: 'flex-start',
  },
  questionText: {
    width: '100%',
  },
  chevronBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 2,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  reorderGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  crudGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
