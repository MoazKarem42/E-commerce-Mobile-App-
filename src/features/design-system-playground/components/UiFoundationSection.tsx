import { ArrowRight, Bell, Heart, ShoppingCart, Sparkles, Trash2 } from 'lucide-react-native';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  AppAvatar,
  AppBadge,
  type AppBadgeTone,
  AppButton,
  AppDivider,
  AppSurface,
  AppText,
  CarouselDots,
  FilterChip,
  IconButton,
  StepProgress,
} from '@/components/ui';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

import { PlaygroundGroup, PlaygroundSection } from './PlaygroundSection';

const BADGE_TONES: AppBadgeTone[] = [
  'brand',
  'brandSubtle',
  'success',
  'warning',
  'danger',
  'neutral',
  'info',
];

export function UiFoundationSection() {
  const { theme } = useAppTheme();
  const { language, rowDirection, iconMirrorStyle } = useDirection();
  const isAr = language === 'ar';

  const [isWishlisted, setIsWishlisted] = useState(true);
  const [chipSelected, setChipSelected] = useState(true);
  const [removableVisible, setRemovableVisible] = useState(true);
  const [activeSlide, setActiveSlide] = useState(1);

  return (
    <PlaygroundSection
      title={isAr ? 'العناصر الأساسية (UI)' : 'Foundation UI'}
      subtitle={
        isAr
          ? 'الأزرار والأيقونات والشارات والصور الرمزية والأسطح والمؤشرات.'
          : 'Buttons, icon actions, badges, avatars, surfaces, progress, and chips.'
      }
    >
      <PlaygroundGroup label="AppButton">
        <AppSurface variant="card" padding="md" style={{ gap: theme.spacing.sm }}>
          <View style={[styles.wrapRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
            <AppButton label={isAr ? 'أساسي' : 'Primary'} variant="primary" onPress={() => {}} />
            <AppButton
              label={isAr ? 'ثانوي' : 'Secondary'}
              variant="secondary"
              onPress={() => {}}
            />
            <AppButton label={isAr ? 'محدد' : 'Outline'} variant="outline" onPress={() => {}} />
            <AppButton label={isAr ? 'شفاف' : 'Ghost'} variant="ghost" onPress={() => {}} />
            <AppButton
              label={isAr ? 'حذف' : 'Destructive'}
              variant="destructive"
              onPress={() => {}}
            />
          </View>

          <AppDivider spacing="xs" />

          <View style={[styles.wrapRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
            <AppButton
              label={isAr ? 'جاري التحميل' : 'Loading'}
              variant="primary"
              loading
              onPress={() => {}}
            />
            <AppButton
              label={isAr ? 'معطل' : 'Disabled'}
              variant="secondary"
              disabled
              onPress={() => {}}
            />
          </View>

          <View style={[styles.wrapRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
            <AppButton label="SM" size="sm" variant="secondary" onPress={() => {}} />
            <AppButton label="MD" size="md" variant="secondary" onPress={() => {}} />
            <AppButton label="LG" size="lg" variant="secondary" onPress={() => {}} />
          </View>

          <AppButton
            label={isAr ? 'متابعة التسوق' : 'Continue Shopping'}
            variant="primary"
            fullWidth
            startIcon={
              <ShoppingCart size={theme.sizing.iconSize.sm} color={theme.colors.accentForeground} />
            }
            endIcon={
              <View style={iconMirrorStyle}>
                <ArrowRight size={theme.sizing.iconSize.sm} color={theme.colors.accentForeground} />
              </View>
            }
            onPress={() => {}}
          />
        </AppSurface>
      </PlaygroundGroup>

      <PlaygroundGroup label="IconButton">
        <AppSurface variant="card" padding="md">
          <View style={[styles.iconRow, { flexDirection: rowDirection, gap: theme.spacing.md }]}>
            <IconButton
              icon={ShoppingCart}
              variant="surface"
              accessibilityLabel={isAr ? 'سلة التسوق' : 'Cart'}
              onPress={() => {}}
            />
            <IconButton
              icon={Heart}
              variant="overlay"
              accessibilityLabel={isAr ? 'مفضلة' : 'Wishlist'}
              onPress={() => {}}
            />
            <IconButton
              icon={Sparkles}
              variant="ghost"
              accessibilityLabel={isAr ? 'مميز' : 'Featured'}
              onPress={() => {}}
            />
            <IconButton
              icon={Trash2}
              variant="danger"
              accessibilityLabel={isAr ? 'حذف' : 'Delete'}
              onPress={() => {}}
            />
            <IconButton
              icon={Heart}
              variant="surface"
              active={isWishlisted}
              accessibilityLabel={isAr ? 'تبديل المفضلة' : 'Toggle favorite'}
              onPress={() => setIsWishlisted((prev) => !prev)}
            />
            <IconButton
              icon={Bell}
              variant="surface"
              badgeText={isAr ? 'قريباً' : 'Soon'}
              accessibilityLabel={isAr ? 'التنبيهات' : 'Notifications'}
              onPress={() => {}}
            />
          </View>
        </AppSurface>
      </PlaygroundGroup>

      <PlaygroundGroup label="AppBadge">
        <AppSurface variant="card" padding="md" style={{ gap: theme.spacing.md }}>
          <View style={[styles.wrapRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
            {BADGE_TONES.map((tone) => (
              <AppBadge key={tone} label={tone} tone={tone} shape="pill" />
            ))}
          </View>
          <View style={[styles.wrapRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
            <AppBadge label={isAr ? 'وسم' : 'Tag'} tone="brandSubtle" shape="tag" />
            <AppBadge label={isAr ? 'مباشر' : 'Live'} tone="success" shape="pill" dot />
            <AppBadge label={isAr ? 'محدود' : 'Limited'} tone="warning" shape="tag" dot />
            <AppBadge label={isAr ? 'عاجل' : 'Alert'} tone="danger" shape="pill" dot />
          </View>
        </AppSurface>
      </PlaygroundGroup>

      <PlaygroundGroup label="AppAvatar · AppDivider">
        <AppSurface variant="card" padding="md" style={{ gap: theme.spacing.md }}>
          <View style={[styles.iconRow, { flexDirection: rowDirection, gap: theme.spacing.md }]}>
            <AppAvatar name="Omar Adel" size="sm" />
            <AppAvatar name="Nour Hassan" size="md" bordered />
            <AppAvatar name="Z Line Store" size="lg" bordered />
            <AppDivider orientation="vertical" style={{ height: 40 }} />
            <AppAvatar size="md" />
          </View>
          <AppDivider />
          <AppText variant="caption" color="textMuted">
            {isAr ? 'فاصل بإزاحة بداية (inset):' : 'Inset divider below:'}
          </AppText>
          <AppDivider inset />
        </AppSurface>
      </PlaygroundGroup>

      <PlaygroundGroup label="AppSurface">
        <View style={[styles.surfaceGrid, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
          <AppSurface variant="card" padding="md" style={styles.surfaceTile}>
            <AppText variant="label" color="textPrimary">
              card
            </AppText>
          </AppSurface>
          <AppSurface
            variant="elevated"
            elevationLevel="floating"
            padding="md"
            style={styles.surfaceTile}
          >
            <AppText variant="label" color="textPrimary">
              elevated
            </AppText>
          </AppSurface>
          <AppSurface variant="control" padding="md" style={styles.surfaceTile}>
            <AppText variant="label" color="textPrimary">
              control
            </AppText>
          </AppSurface>
          <AppSurface variant="card" selected padding="md" style={styles.surfaceTile}>
            <AppText variant="label" color="accentText">
              selected
            </AppText>
          </AppSurface>
        </View>
      </PlaygroundGroup>

      <PlaygroundGroup label="CarouselDots · StepProgress · FilterChip">
        <AppSurface variant="card" padding="md" style={{ gap: theme.spacing.md }}>
          <View style={[styles.betweenRow, { flexDirection: rowDirection }]}>
            <CarouselDots count={4} activeIndex={activeSlide} />
            <AppButton
              label={isAr ? 'التالي' : 'Next dot'}
              size="sm"
              variant="ghost"
              onPress={() => setActiveSlide((prev) => (prev + 1) % 4)}
            />
          </View>

          <View style={{ gap: theme.spacing.xs }}>
            <AppText variant="caption" color="textMuted">
              {isAr ? 'مراحل منفصلة (2 / 3)' : 'Discrete (2 / 3)'}
            </AppText>
            <StepProgress steps={3} currentStep={2} />
          </View>

          <View style={{ gap: theme.spacing.xs }}>
            <AppText variant="caption" color="textMuted">
              {isAr ? 'شريط خطي (65%)' : 'Linear (65%)'}
            </AppText>
            <StepProgress progress={0.65} />
          </View>

          <View style={[styles.wrapRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
            <FilterChip
              label={isAr ? 'محدد' : 'Selected'}
              selected={chipSelected}
              onPress={() => setChipSelected((prev) => !prev)}
            />
            <FilterChip label={isAr ? 'غير محدد' : 'Unselected'} onPress={() => {}} />
            {removableVisible ? (
              <FilterChip
                label={isAr ? 'أبل ×' : 'Apple'}
                selected
                onRemove={() => setRemovableVisible(false)}
              />
            ) : (
              <FilterChip
                label={isAr ? 'استعادة الشريحة' : 'Restore chip'}
                onPress={() => setRemovableVisible(true)}
              />
            )}
          </View>
        </AppSurface>
      </PlaygroundGroup>
    </PlaygroundSection>
  );
}

const styles = StyleSheet.create({
  wrapRow: {
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  iconRow: {
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  betweenRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  surfaceGrid: {
    flexWrap: 'wrap',
  },
  surfaceTile: {
    width: '48%',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
  },
});
