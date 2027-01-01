import { ChevronDown } from 'lucide-react-native';
import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { AppSurface } from '@/components/ui/AppSurface';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

export interface FaqAccordionItemProps {
  question: string;
  answer: string;
  expanded: boolean;
  onToggle: () => void;
  style?: StyleProp<ViewStyle>;
}

export function FaqAccordionItem({
  question,
  answer,
  expanded,
  onToggle,
  style,
}: FaqAccordionItemProps) {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();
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
    <AppSurface variant="card" radius="card" padding="none" style={[styles.card, style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          expanded ? t('content.faqs.a11y.collapse') : t('content.faqs.a11y.expand')
        }
        accessibilityHint={question}
        accessibilityState={{ expanded }}
        onPress={onToggle}
        style={({ pressed }) => [
          styles.header,
          {
            minHeight: theme.sizing.minTouchTarget,
            flexDirection: rowDirection,
            padding: theme.spacing.cardPadding,
            gap: theme.spacing.md,
            opacity: pressed ? 0.8 : 1,
          },
        ]}
      >
        <AppText variant="title" color="textPrimary" style={styles.question}>
          {question}
        </AppText>

        <Animated.View style={[styles.chevronBox, chevronStyle]}>
          <ChevronDown
            size={theme.sizing.iconSize.lg}
            color={theme.colors.textSecondary}
            strokeWidth={theme.sizing.iconStroke.regular}
          />
        </Animated.View>
      </Pressable>

      {expanded ? (
        <View
          style={{
            paddingHorizontal: theme.spacing.cardPadding,
            paddingBottom: theme.spacing.cardPadding,
          }}
        >
          <AppText variant="body" color="textSecondary">
            {answer}
          </AppText>
        </View>
      ) : null}
    </AppSurface>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
  header: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  question: {
    flex: 1,
  },
  chevronBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
