import { Tag } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { InlineBanner } from '@/components/feedback/InlineBanner';
import { AppInput } from '@/components/forms/AppInput';
import { AppButton } from '@/components/ui/AppButton';
import { AppSurface } from '@/components/ui/AppSurface';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

export interface CartCouponSectionProps {
  couponInput: string;
  onCouponInputChange: (value: string) => void;
  onApply: () => void;
  onRemove: () => void;
  onBrowseCoupons: () => void;
  appliedCouponCode: string | null;
  hasAppliedCoupon: boolean;
  couponSavings: number;
  formattedSavings: string;
  errorMessage: string | null;
  applying: boolean;
  removing: boolean;
}

export function CartCouponSection({
  couponInput,
  onCouponInputChange,
  onApply,
  onRemove,
  onBrowseCoupons,
  appliedCouponCode,
  hasAppliedCoupon,
  couponSavings,
  formattedSavings,
  errorMessage,
  applying,
  removing,
}: CartCouponSectionProps) {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();
  const { t } = useTranslation();

  const appliedTitle = appliedCouponCode
    ? t('cart.couponAppliedWithCode', { code: appliedCouponCode })
    : t('cart.couponApplied');
  const appliedMessage =
    couponSavings > 0 ? t('cart.youSave', { amount: formattedSavings }) : t('cart.couponApplied');

  return (
    <AppSurface
      variant="card"
      radius="card"
      padding="lg"
      style={[styles.card, { gap: theme.spacing.md }]}
    >
      <View style={[styles.headerRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
        <AppText variant="subheading" color="textPrimary" style={styles.flexOne}>
          {t('cart.couponSectionTitle')}
        </AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('cart.browseCoupons')}
          hitSlop={theme.sizing.hitSlop.lg}
          onPress={onBrowseCoupons}
          style={({ pressed }) => [
            styles.browseLink,
            {
              flexDirection: rowDirection,
              minHeight: theme.sizing.minTouchTarget,
              gap: theme.spacing.xs,
              opacity: pressed ? 0.72 : 1,
            },
          ]}
        >
          <Tag size={theme.sizing.iconSize.sm} color={theme.colors.accentText} />
          <AppText variant="label" color="accentText">
            {t('cart.browseCoupons')}
          </AppText>
        </Pressable>
      </View>

      <View style={[styles.inputRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
        <View style={styles.inputFlex}>
          <AppInput
            value={couponInput}
            onChangeText={onCouponInputChange}
            placeholder={t('cart.couponPlaceholder')}
            autoCapitalize="characters"
            autoCorrect={false}
            forceLTR
            returnKeyType="done"
            onSubmitEditing={onApply}
            disabled={applying || removing}
            accessibilityLabel={t('cart.couponPlaceholder')}
          />
        </View>
        <AppButton
          label={t('cart.applyCoupon')}
          variant="secondary"
          size="md"
          loading={applying}
          disabled={removing || couponInput.trim().length === 0}
          onPress={onApply}
        />
      </View>

      {errorMessage ? <InlineBanner tone="danger" message={errorMessage} /> : null}

      {hasAppliedCoupon ? (
        <View style={{ gap: theme.spacing.xs }}>
          <InlineBanner tone="success" title={appliedTitle} message={appliedMessage} />
          <View style={[styles.removeRow, { flexDirection: rowDirection }]}>
            <AppButton
              label={t('cart.removeCoupon')}
              variant="ghost"
              size="sm"
              loading={removing}
              disabled={applying}
              onPress={onRemove}
            />
          </View>
        </View>
      ) : null}
    </AppSurface>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
  headerRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  flexOne: {
    flex: 1,
  },
  browseLink: {
    alignItems: 'center',
  },
  inputRow: {
    alignItems: 'center',
  },
  inputFlex: {
    flex: 1,
  },
  removeRow: {
    justifyContent: 'flex-end',
  },
});
