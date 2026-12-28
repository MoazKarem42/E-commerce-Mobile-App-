import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  type RefreshControlProps,
  ScrollView,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import { type Edge, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

export interface ScreenContainerProps {
  children: React.ReactNode;
  scroll?: boolean;
  keyboardAvoiding?: boolean;
  keyboardAware?: boolean;
  edges?: Edge[];
  contentContainerStyle?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
  padded?: boolean;
  stickyFooter?: React.ReactNode;
  refreshControl?: React.ReactElement<RefreshControlProps>;
  backgroundVariant?: 'primary' | 'secondary';
}

export function ScreenContainer({
  children,
  scroll = true,
  keyboardAvoiding = false,
  keyboardAware = false,
  edges = ['top', 'left', 'right'],
  contentContainerStyle,
  contentStyle,
  style,
  padded = true,
  stickyFooter,
  refreshControl,
  backgroundVariant = 'secondary',
}: ScreenContainerProps) {
  const { theme } = useAppTheme();
  const { direction } = useDirection();
  const insets = useSafeAreaInsets();

  const shouldAvoidKeyboard = keyboardAvoiding || keyboardAware;
  const backgroundColor =
    backgroundVariant === 'primary' ? theme.colors.background : theme.colors.backgroundSecondary;
  const horizontalPadding = padded ? theme.spacing.screenPadding : 0;
  const topPadding = padded ? theme.spacing.screenPadding : 0;
  const bottomInset = edges.includes('bottom') ? 0 : insets.bottom;
  const scrollBottomPadding = stickyFooter ? theme.spacing.lg : theme.spacing.xxxl + bottomInset;

  const body = scroll ? (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[
        styles.scrollContent,
        {
          paddingHorizontal: horizontalPadding,
          paddingTop: topPadding,
          paddingBottom: scrollBottomPadding,
          gap: theme.spacing.lg,
        },
        contentStyle,
        contentContainerStyle,
      ]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      refreshControl={refreshControl}
    >
      {children}
    </ScrollView>
  ) : (
    <View
      style={[
        styles.staticContent,
        {
          paddingHorizontal: horizontalPadding,
          paddingTop: topPadding,
          paddingBottom: stickyFooter ? 0 : padded ? theme.spacing.screenPadding : 0,
        },
        contentStyle,
        contentContainerStyle,
      ]}
    >
      {children}
    </View>
  );

  const content = (
    <View style={styles.flex}>
      {body}
      {stickyFooter}
    </View>
  );

  return (
    <SafeAreaView
      edges={edges}
      style={[
        styles.safeArea,
        {
          backgroundColor,
          direction,
        },
        style,
      ]}
    >
      {shouldAvoidKeyboard ? (
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          {content}
        </KeyboardAvoidingView>
      ) : (
        content
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  staticContent: {
    flex: 1,
  },
});
