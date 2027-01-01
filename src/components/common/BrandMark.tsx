import React from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';

export interface BrandMarkProps {
  size?: number;
  style?: StyleProp<ViewStyle>;
}

export function BrandMark({ size = 24, style }: BrandMarkProps) {
  const { theme } = useAppTheme();

  return (
    <View style={[styles.mark, { width: size, height: size }, style]} accessible={false}>
      <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <Rect x="4" y="5" width="24" height="5" rx="1.5" fill={theme.colors.textPrimary} />
        <Rect x="4" y="22" width="24" height="5" rx="1.5" fill={theme.colors.textPrimary} />
        <Path d="M26 5L11.5 27H6L20.5 5H26Z" fill={theme.colors.accentBrand} />
      </Svg>
    </View>
  );
}

export interface BrandLogoProps {
  markSize?: number;
  wordmark: string;
  orientation?: 'horizontal' | 'stacked';
  style?: StyleProp<ViewStyle>;
}

export function BrandLogo({
  markSize = 40,
  wordmark,
  orientation = 'horizontal',
  style,
}: BrandLogoProps) {
  const { theme } = useAppTheme();
  const isStacked = orientation === 'stacked';

  return (
    <View
      style={[
        isStacked ? styles.stacked : styles.horizontal,
        { gap: isStacked ? theme.spacing.sm : theme.spacing.sm },
        style,
      ]}
    >
      <BrandMark size={markSize} />
      <AppText
        variant={isStacked ? 'screenTitle' : 'sectionTitle'}
        color="textPrimary"
        numberOfLines={1}
      >
        {wordmark}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  mark: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  horizontal: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stacked: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
