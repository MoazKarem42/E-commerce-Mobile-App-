import { Calendar, Clock, Mail, MapPin, Phone } from 'lucide-react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { ErrorState } from '@/components/feedback/ErrorState';
import { ListRowSkeleton } from '@/components/feedback/Skeleton';
import { ListGroup } from '@/components/layout/ListGroup';
import { ListRow } from '@/components/layout/ListRow';
import { AppSurface } from '@/components/ui/AppSurface';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

import type { StoreSettingsDto } from '../types';

export interface StoreInfoCardProps {
  title?: string;
  settings?: StoreSettingsDto;
  isLoading?: boolean;
  isError?: boolean;
  error?: unknown;
  onRetry?: () => void;
  onEmailPress?: () => void;
  onPhonePress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function StoreInfoCard({
  title,
  settings,
  isLoading = false,
  isError = false,
  error,
  onRetry,
  onEmailPress,
  onPhonePress,
  style,
}: StoreInfoCardProps) {
  const { theme } = useAppTheme();
  const { textAlignEnd } = useDirection();
  const { t } = useTranslation();

  const resolvedTitle = title ?? t('content.contact.storeInfoTitle');

  if (isLoading) {
    return (
      <View style={[styles.wrapper, { gap: theme.spacing.sm }, style]}>
        <AppText
          variant="overline"
          color="textMuted"
          style={{ paddingHorizontal: theme.spacing.xs }}
        >
          {resolvedTitle}
        </AppText>
        <AppSurface variant="card" radius="card" padding="sm">
          <ListRowSkeleton showAvatar={false} showTrailing />
          <ListRowSkeleton showAvatar={false} showTrailing />
          <ListRowSkeleton showAvatar={false} showTrailing={false} />
        </AppSurface>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={[styles.wrapper, { gap: theme.spacing.sm }, style]}>
        <AppText
          variant="overline"
          color="textMuted"
          style={{ paddingHorizontal: theme.spacing.xs }}
        >
          {resolvedTitle}
        </AppText>
        <ErrorState
          compact
          error={error}
          title={t('content.contact.settingsError')}
          onRetry={onRetry}
        />
      </View>
    );
  }

  if (!settings) {
    return null;
  }

  const email = settings.email?.trim();
  const phone = settings.phone?.trim();
  const address = settings.address?.trim();
  const storeDays = settings.storeDays?.trim();
  const workingHours = settings.workingHours?.trim();

  if (!email && !phone && !address && !storeDays && !workingHours) {
    return null;
  }

  return (
    <ListGroup title={resolvedTitle} style={style}>
      {email ? (
        <ListRow
          variant="menu"
          leadingIcon={Mail}
          title={t('content.contact.emailLabel')}
          trailing={
            <AppText
              variant="bodySmall"
              color="accentText"
              numberOfLines={1}
              style={[styles.ltrTrailing, { textAlign: textAlignEnd }]}
            >
              {email}
            </AppText>
          }
          onPress={onEmailPress}
          showChevron={Boolean(onEmailPress)}
        />
      ) : null}

      {phone ? (
        <ListRow
          variant="menu"
          leadingIcon={Phone}
          title={t('content.contact.phoneLabel')}
          trailing={
            <AppText
              variant="bodySmall"
              color="accentText"
              numberOfLines={1}
              style={[styles.ltrTrailing, { textAlign: textAlignEnd }]}
            >
              {phone}
            </AppText>
          }
          onPress={onPhonePress}
          showChevron={Boolean(onPhonePress)}
        />
      ) : null}

      {address ? (
        <ListRow
          variant="menu"
          leadingIcon={MapPin}
          title={t('content.contact.addressLabel')}
          subtitle={address}
          showChevron={false}
        />
      ) : null}

      {storeDays ? (
        <ListRow
          variant="menu"
          leadingIcon={Calendar}
          title={t('content.contact.storeDaysLabel')}
          subtitle={storeDays}
          showChevron={false}
        />
      ) : null}

      {workingHours ? (
        <ListRow
          variant="menu"
          leadingIcon={Clock}
          title={t('content.contact.workingHoursLabel')}
          trailing={
            <AppText
              variant="bodySmall"
              color="textSecondary"
              numberOfLines={1}
              style={[styles.ltrTrailing, { textAlign: textAlignEnd }]}
            >
              {workingHours}
            </AppText>
          }
          showChevron={false}
        />
      ) : null}
    </ListGroup>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  ltrTrailing: {
    writingDirection: 'ltr',
    flexShrink: 1,
    maxWidth: '62%',
  },
});
