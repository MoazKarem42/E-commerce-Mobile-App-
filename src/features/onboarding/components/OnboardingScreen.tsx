import { Image } from 'expo-image';
import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { ScreenContainer } from '@/layouts/ScreenContainer';

import brandMark from '../../../../assets/brand-mark.png';
import { ONBOARDING_ANIMATION, ONBOARDING_LAYOUT } from '../constants';
import { useOnboardingScreen } from '../hooks/useOnboardingScreen';

export function OnboardingScreen() {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const { isExiting, handleComplete } = useOnboardingScreen();

  const logoScale = useSharedValue<number>(ONBOARDING_ANIMATION.LOGO_INITIAL_SCALE);
  const logoOpacity = useSharedValue(0);
  const haloProgress = useSharedValue(0);
  const outerRingProgress = useSharedValue(0);
  const barScaleX = useSharedValue(0);
  const barOpacity = useSharedValue(0);
  const nameOpacity = useSharedValue(0);
  const nameTranslateY = useSharedValue<number>(ONBOARDING_ANIMATION.NAME_INITIAL_TRANSLATE_Y);
  const exitOpacity = useSharedValue(1);
  const exitScale = useSharedValue(1);

  useEffect(() => {
    logoOpacity.value = withTiming(1, {
      duration: ONBOARDING_ANIMATION.LOGO_FADE_DURATION_MS,
      easing: Easing.out(Easing.cubic),
    });
    logoScale.value = withSpring(1, theme.motion.springs.gentle);

    haloProgress.value = withRepeat(
      withTiming(1, {
        duration: ONBOARDING_ANIMATION.HALO_PULSE_DURATION_MS,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      true,
    );

    outerRingProgress.value = withDelay(
      ONBOARDING_ANIMATION.BAR_DELAY_MS,
      withRepeat(
        withTiming(1, {
          duration: ONBOARDING_ANIMATION.HALO_PULSE_DURATION_MS,
          easing: Easing.inOut(Easing.ease),
        }),
        -1,
        true,
      ),
    );

    barOpacity.value = withDelay(
      ONBOARDING_ANIMATION.BAR_DELAY_MS,
      withTiming(1, {
        duration: ONBOARDING_ANIMATION.BAR_DURATION_MS,
        easing: Easing.out(Easing.cubic),
      }),
    );
    barScaleX.value = withDelay(
      ONBOARDING_ANIMATION.BAR_DELAY_MS,
      withTiming(1, {
        duration: ONBOARDING_ANIMATION.BAR_DURATION_MS,
        easing: Easing.out(Easing.cubic),
      }),
    );

    nameOpacity.value = withDelay(
      ONBOARDING_ANIMATION.NAME_DELAY_MS,
      withTiming(1, {
        duration: ONBOARDING_ANIMATION.NAME_DURATION_MS,
        easing: Easing.out(Easing.cubic),
      }),
    );
    nameTranslateY.value = withDelay(
      ONBOARDING_ANIMATION.NAME_DELAY_MS,
      withTiming(0, {
        duration: ONBOARDING_ANIMATION.NAME_DURATION_MS,
        easing: Easing.out(Easing.cubic),
      }),
    );

    return () => {
      cancelAnimation(logoScale);
      cancelAnimation(logoOpacity);
      cancelAnimation(haloProgress);
      cancelAnimation(outerRingProgress);
      cancelAnimation(barScaleX);
      cancelAnimation(barOpacity);
      cancelAnimation(nameOpacity);
      cancelAnimation(nameTranslateY);
    };
  }, [
    barOpacity,
    barScaleX,
    haloProgress,
    logoOpacity,
    logoScale,
    nameOpacity,
    nameTranslateY,
    outerRingProgress,
    theme.motion.springs.gentle,
  ]);

  useEffect(() => {
    if (!isExiting) {
      return undefined;
    }
    exitOpacity.value = withTiming(0, {
      duration: ONBOARDING_ANIMATION.EXIT_DURATION_MS,
      easing: Easing.in(Easing.cubic),
    });
    exitScale.value = withTiming(ONBOARDING_ANIMATION.EXIT_SCALE, {
      duration: ONBOARDING_ANIMATION.EXIT_DURATION_MS,
      easing: Easing.in(Easing.cubic),
    });
    return () => {
      cancelAnimation(exitOpacity);
      cancelAnimation(exitScale);
    };
  }, [exitOpacity, exitScale, isExiting]);

  const containerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: exitOpacity.value,
    transform: [{ scale: exitScale.value }],
  }));

  const logoAnimatedStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const haloAnimatedStyle = useAnimatedStyle(() => ({
    opacity: 0.4 + haloProgress.value * 0.4,
    transform: [
      {
        scale:
          ONBOARDING_ANIMATION.HALO_SCALE_MIN +
          haloProgress.value *
            (ONBOARDING_ANIMATION.HALO_SCALE_MAX - ONBOARDING_ANIMATION.HALO_SCALE_MIN),
      },
    ],
  }));

  const outerRingAnimatedStyle = useAnimatedStyle(() => ({
    opacity: 0.16 + outerRingProgress.value * 0.24,
    transform: [
      {
        scale:
          ONBOARDING_ANIMATION.OUTER_RING_SCALE_MIN +
          outerRingProgress.value *
            (ONBOARDING_ANIMATION.OUTER_RING_SCALE_MAX - ONBOARDING_ANIMATION.OUTER_RING_SCALE_MIN),
      },
    ],
  }));

  const barAnimatedStyle = useAnimatedStyle(() => ({
    opacity: barOpacity.value,
    transform: [{ scaleX: barScaleX.value }],
  }));

  const nameAnimatedStyle = useAnimatedStyle(() => ({
    opacity: nameOpacity.value,
    transform: [{ translateY: nameTranslateY.value }],
  }));

  return (
    <ScreenContainer
      scroll={false}
      padded={false}
      backgroundVariant="primary"
      edges={['top', 'bottom', 'left', 'right']}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('onboarding.tapToContinue')}
        onPress={handleComplete}
        style={styles.pressable}
      >
        <Animated.View
          style={[
            styles.content,
            {
              paddingHorizontal: theme.spacing.screenPadding,
              gap: theme.spacing.xl,
            },
            containerAnimatedStyle,
          ]}
        >
          <View style={styles.logoStage}>
            <Animated.View
              style={[
                styles.ring,
                {
                  width: ONBOARDING_LAYOUT.OUTER_RING_SIZE,
                  height: ONBOARDING_LAYOUT.OUTER_RING_SIZE,
                  borderRadius: theme.radius.full,
                  borderWidth: theme.sizing.borderWidth,
                  borderColor: theme.colors.accentBorder,
                },
                outerRingAnimatedStyle,
              ]}
            />
            <Animated.View
              style={[
                styles.ring,
                {
                  width: ONBOARDING_LAYOUT.HALO_SIZE,
                  height: ONBOARDING_LAYOUT.HALO_SIZE,
                  borderRadius: theme.radius.full,
                  backgroundColor: theme.colors.accentSoft,
                  borderWidth: theme.sizing.borderWidth,
                  borderColor: theme.colors.accentBorder,
                },
                haloAnimatedStyle,
              ]}
            />
            <Animated.View
              style={[
                styles.logoFrame,
                theme.elevation.lg,
                {
                  width: ONBOARDING_LAYOUT.LOGO_SIZE,
                  height: ONBOARDING_LAYOUT.LOGO_SIZE,
                  borderRadius: theme.radius.xl,
                  borderWidth: theme.sizing.borderWidth,
                  borderColor: theme.colors.accentBorder,
                  backgroundColor: theme.colors.surfaceCard,
                },
                logoAnimatedStyle,
              ]}
            >
              <Image
                source={brandMark}
                contentFit="cover"
                style={styles.logoImage}
                accessible={false}
              />
            </Animated.View>
          </View>

          <View style={[styles.brandTextBlock, { gap: theme.spacing.md }]}>
            <Animated.View
              style={[
                styles.accentBar,
                {
                  width: ONBOARDING_LAYOUT.ACCENT_BAR_WIDTH,
                  height: ONBOARDING_LAYOUT.ACCENT_BAR_HEIGHT,
                  borderRadius: theme.radius.pill,
                  backgroundColor: theme.colors.accentBrand,
                },
                barAnimatedStyle,
              ]}
            />
            <Animated.View style={nameAnimatedStyle}>
              <AppText variant="display" color="textPrimary" align="center">
                {t('app.name')}
              </AppText>
            </Animated.View>
          </View>
        </Animated.View>

        <View
          style={[
            styles.hintFooter,
            {
              bottom: theme.spacing.xxl,
              paddingHorizontal: theme.spacing.screenPadding,
            },
          ]}
        >
          <AppText variant="caption" color="textMuted" align="center">
            {t('onboarding.tapToContinue')}
          </AppText>
        </View>
      </Pressable>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  pressable: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoStage: {
    width: ONBOARDING_LAYOUT.OUTER_RING_SIZE,
    height: ONBOARDING_LAYOUT.OUTER_RING_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
  },
  logoFrame: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  brandTextBlock: {
    alignItems: 'center',
  },
  accentBar: {
    alignSelf: 'center',
  },
  hintFooter: {
    position: 'absolute',
    start: 0,
    end: 0,
    alignItems: 'center',
  },
});
