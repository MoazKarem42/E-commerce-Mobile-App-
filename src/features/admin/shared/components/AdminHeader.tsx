import { useRouter } from 'expo-router';
import { ArrowLeft, Plus, Store } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { ROUTES } from '@/navigation/routes';

export type AdminHeaderVariant = 'root' | 'tab' | 'subpage';

export interface AdminHeaderProps {
  variant?: AdminHeaderVariant;
  title: string;
  eyebrow?: string;
  onBackPress?: () => void;
  showStoreButton?: boolean;
  showLanguageToggle?: boolean;
  addLabel?: string;
  onAddPress?: () => void;
  rightSlot?: React.ReactNode;
  bordered?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function AdminHeader({
  variant = 'tab',
  title,
  eyebrow,
  onBackPress,
  showStoreButton,
  showLanguageToggle,
  addLabel,
  onAddPress,
  rightSlot,
  bordered = true,
  style,
}: AdminHeaderProps) {
  const { theme } = useAppTheme();
  const { iconMirrorStyle, language, changeLanguage } = useDirection();
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const shouldShowStoreButton = showStoreButton ?? (variant === 'root' || variant === 'tab');
  const shouldShowLanguageToggle = showLanguageToggle ?? variant === 'root';
  const shouldShowBack = variant === 'subpage' || Boolean(onBackPress);

  const handleBack = () => {
    if (onBackPress) {
      onBackPress();
      return;
    }
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace(ROUTES.ADMIN);
  };

  const handleExitToStore = () => {
    router.replace(ROUTES.HOME);
  };

  const handleToggleLanguage = () => {
    void changeLanguage(language === 'en' ? 'ar' : 'en');
  };

  const backButton = shouldShowBack ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('common.back')}
      hitSlop={theme.sizing.hitSlop.sm}
      onPress={handleBack}
      style={({ pressed }) => [
        styles.backButton,
        {
          width: theme.sizing.buttonHeight.sm + theme.spacing.xs,
          height: theme.sizing.buttonHeight.sm + theme.spacing.xs,
          backgroundColor: theme.colors.surfaceControl,
          borderColor: theme.colors.border,
          borderWidth: theme.sizing.borderWidth,
          borderRadius: theme.radius.pill,
          opacity: pressed ? 0.75 : 1,
        },
      ]}
    >
      <View style={iconMirrorStyle}>
        <ArrowLeft size={theme.sizing.iconSize.md} color={theme.colors.textPrimary} />
      </View>
    </Pressable>
  ) : null;

  const storeButton = shouldShowStoreButton ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('admin.nav.backToStore')}
      hitSlop={theme.sizing.hitSlop.sm}
      onPress={handleExitToStore}
      style={({ pressed }) => [
        styles.pillButton,
        {
          minHeight: theme.sizing.buttonHeight.sm,
          paddingHorizontal: theme.spacing.md,
          gap: theme.spacing.xs,
          backgroundColor: theme.colors.surfaceControl,
          borderColor: theme.colors.border,
          borderWidth: theme.sizing.borderWidth,
          borderRadius: theme.radius.button,
          opacity: pressed ? 0.75 : 1,
        },
      ]}
    >
      <Store size={theme.sizing.iconSize.sm} color={theme.colors.textPrimary} />
      <AppText variant="label" color="textPrimary" numberOfLines={1}>
        {t('admin.nav.storeButton')}
      </AppText>
    </Pressable>
  ) : null;

  const languageToggle = shouldShowLanguageToggle ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('admin.nav.switchLanguage')}
      hitSlop={theme.sizing.hitSlop.sm}
      onPress={handleToggleLanguage}
      style={({ pressed }) => [
        styles.pillButton,
        {
          minHeight: theme.sizing.buttonHeight.sm,
          paddingHorizontal: theme.spacing.md,
          backgroundColor: theme.colors.surfaceCard,
          borderColor: theme.colors.border,
          borderWidth: theme.sizing.borderWidth,
          borderRadius: theme.radius.button,
          opacity: pressed ? 0.75 : 1,
        },
      ]}
    >
      <AppText variant="label" color="textPrimary" numberOfLines={1}>
        {language === 'en'
          ? t('admin.common.languageSwitchAr')
          : t('admin.common.languageSwitchEn')}
      </AppText>
    </Pressable>
  ) : null;

  const addButton = onAddPress ? (
    <AppButton
      label={addLabel ?? t('admin.common.add')}
      variant="primary"
      size="sm"
      startIcon={<Plus size={theme.sizing.iconSize.sm} color={theme.colors.accentForeground} />}
      onPress={onAddPress}
    />
  ) : null;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
          borderBottomColor: theme.colors.border,
          borderBottomWidth: bordered ? theme.sizing.borderWidth : 0,
          paddingTop: Math.max(insets.top, theme.spacing.sm),
          paddingBottom: theme.spacing.md,
          paddingHorizontal: theme.spacing.screenPadding,
        },
        style,
      ]}
    >
      <View
        style={[
          styles.row,
          {
            minHeight: theme.sizing.headerHeight - theme.spacing.sm,
            gap: theme.spacing.sm,
          },
        ]}
      >
        <View style={[styles.leftGroup, { gap: theme.spacing.sm }]}>
          {backButton}
          <View style={[styles.titleBlock, { gap: theme.spacing.xxs }]}>
            {eyebrow ? (
              <AppText variant="caption" color="accentText" numberOfLines={1}>
                {eyebrow}
              </AppText>
            ) : null}
            <View style={[styles.titleRow, { gap: theme.spacing.xs }]}>
              {variant === 'root' ? (
                <View
                  style={{
                    width: theme.spacing.sm,
                    height: theme.spacing.sm,
                    borderRadius: theme.radius.pill,
                    backgroundColor: theme.colors.accentBrand,
                  }}
                />
              ) : null}
              <AppText
                variant="sectionTitle"
                color="textPrimary"
                numberOfLines={1}
                style={styles.titleText}
              >
                {title}
              </AppText>
            </View>
          </View>
        </View>

        <View style={[styles.rightGroup, { gap: theme.spacing.xs }]}>
          {languageToggle}
          {storeButton}
          {addButton}
          {rightSlot}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 0,
  },
  titleBlock: {
    flex: 1,
    minWidth: 0,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  titleText: {
    flexShrink: 1,
  },
  rightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
  },
  backButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
