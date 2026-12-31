import { Check, Copy } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppBadge } from '@/components/ui/AppBadge';
import { AppButton } from '@/components/ui/AppButton';
import { AppDivider } from '@/components/ui/AppDivider';
import { AppSurface } from '@/components/ui/AppSurface';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

export type CouponCardVariant = 'compact' | 'full';
export type CouponCardState = 'default' | 'copied' | 'applied' | 'expired';

export interface CouponCardProps {
  code: string;
  description: string;
  discountLabel?: string;
  expiresSoon?: boolean;
  expiresSoonLabel?: string;
  variant?: CouponCardVariant;
  state?: CouponCardState;
  onCopy?: () => void;
  onApply?: () => void;
  applying?: boolean;
  copyLabel?: string;
  copiedLabel?: string;
  applyLabel?: string;
  appliedLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export function CouponCard({
  code,
  description,
  discountLabel,
  expiresSoon = false,
  expiresSoonLabel,
  variant = 'compact',
  state = 'default',
  onCopy,
  onApply,
  applying = false,
  copyLabel,
  copiedLabel,
  applyLabel,
  appliedLabel,
  style,
}: CouponCardProps) {
  const { theme } = useAppTheme();
  const { rowDirection } = useDirection();
  const { t } = useTranslation();

  const isFull = variant === 'full';
  const isCopied = state === 'copied';
  const isApplied = state === 'applied';
  const isExpired = state === 'expired';
  const resolvedExpiresSoonLabel = expiresSoonLabel ?? t('components.expiresSoon');
  const resolvedCopiedLabel = copiedLabel ?? t('components.copied');
  const resolvedCopyLabel = isCopied
    ? resolvedCopiedLabel
    : (copyLabel ?? (isFull ? t('coupons.copyCode') : t('common.copy')));
  const resolvedApplyLabel = isApplied
    ? (appliedLabel ?? t('components.applied'))
    : (applyLabel ?? t('components.applyToCart'));
  const copyIconColor = isCopied ? theme.colors.success : theme.colors.textPrimary;

  return (
    <AppSurface
      variant="card"
      radius="card"
      padding="lg"
      style={[styles.card, { gap: theme.spacing.md, opacity: isExpired ? 0.55 : 1 }, style]}
    >
      <View style={[styles.header, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
        <View style={[styles.codeGroup, { gap: theme.spacing.xs }]}>
          <View style={[styles.codeRow, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
            <AppText
              variant="sectionTitle"
              color="accentText"
              numberOfLines={1}
              style={styles.ltrText}
            >
              {code}
            </AppText>
            {expiresSoon && !isExpired ? (
              <AppBadge label={resolvedExpiresSoonLabel} tone="warning" size="sm" shape="pill" />
            ) : null}
          </View>
          {isFull && discountLabel ? (
            <AppBadge label={discountLabel} tone="brandSubtle" size="sm" shape="tag" />
          ) : null}
        </View>

        {!isFull && onCopy ? (
          <AppButton
            label={resolvedCopyLabel}
            variant="secondary"
            size="sm"
            disabled={isExpired}
            onPress={onCopy}
            startIcon={
              isCopied ? (
                <Check size={theme.sizing.iconSize.xs} color={copyIconColor} strokeWidth={2} />
              ) : (
                <Copy size={theme.sizing.iconSize.xs} color={copyIconColor} strokeWidth={2} />
              )
            }
          />
        ) : null}
      </View>

      <AppText variant="body" color="textSecondary">
        {description}
      </AppText>

      {isFull && (onCopy || onApply) ? (
        <>
          <AppDivider />
          <View style={[styles.actions, { flexDirection: rowDirection, gap: theme.spacing.sm }]}>
            {onCopy ? (
              <AppButton
                label={resolvedCopyLabel}
                variant="secondary"
                size="sm"
                disabled={isExpired}
                fullWidth
                onPress={onCopy}
                startIcon={
                  isCopied ? (
                    <Check size={theme.sizing.iconSize.xs} color={copyIconColor} strokeWidth={2} />
                  ) : (
                    <Copy size={theme.sizing.iconSize.xs} color={copyIconColor} strokeWidth={2} />
                  )
                }
                style={styles.flexOne}
              />
            ) : null}
            {onApply ? (
              <AppButton
                label={resolvedApplyLabel}
                variant={isApplied ? 'secondary' : 'primary'}
                size="sm"
                loading={applying}
                disabled={applying || isExpired || isApplied}
                fullWidth
                onPress={onApply}
                startIcon={
                  isApplied ? (
                    <Check
                      size={theme.sizing.iconSize.xs}
                      color={theme.colors.success}
                      strokeWidth={2}
                    />
                  ) : undefined
                }
                style={styles.flexOne}
              />
            ) : null}
          </View>
        </>
      ) : null}
    </AppSurface>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
  },
  header: {
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  codeGroup: {
    flex: 1,
    alignItems: 'flex-start',
  },
  codeRow: {
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  actions: {
    alignItems: 'center',
  },
  flexOne: {
    flex: 1,
  },
  ltrText: {
    writingDirection: 'ltr',
  },
});
