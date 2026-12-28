import type { ImageSource } from 'expo-image';
import { User } from 'lucide-react-native';
import React, { useState } from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppImage } from '@/components/common/AppImage';
import { useAppTheme } from '@/hooks/useAppTheme';

import { AppText } from './AppText';

export type AvatarSize = 'sm' | 'md' | 'lg';

export interface AppAvatarProps {
  source?: ImageSource | string | null;
  name?: string;
  size?: AvatarSize;
  bordered?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

function getInitials(name?: string): string {
  if (!name) {
    return '';
  }
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return '';
  }
  const first = parts[0]?.[0] ?? '';
  const second = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : (parts[0]?.[1] ?? '');
  return (first + second).toUpperCase();
}

function getSourceUri(source?: ImageSource | string | null): string | null {
  if (!source) {
    return null;
  }
  if (typeof source === 'string') {
    const trimmed = source.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  const uri = source.uri?.trim();
  return uri && uri.length > 0 ? uri : null;
}

export function AppAvatar({
  source,
  name,
  size = 'md',
  bordered = false,
  accessibilityLabel,
  style,
}: AppAvatarProps) {
  const { theme } = useAppTheme();
  const [failedUri, setFailedUri] = useState<string | null>(null);

  const dimension = theme.sizing.avatarSize[size];
  const uri = getSourceUri(source);
  const canRenderImage = uri !== null && failedUri !== uri;
  const initials = getInitials(name);

  const textVariant = size === 'sm' ? 'caption' : size === 'lg' ? 'h2' : 'subheading';
  const iconSize =
    size === 'sm'
      ? theme.sizing.iconSize.sm
      : size === 'lg'
        ? theme.sizing.iconSize.xxl
        : theme.sizing.iconSize.xl;

  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel ?? name ?? 'Avatar'}
      style={[
        styles.container,
        {
          width: dimension,
          height: dimension,
          borderRadius: theme.radius.full,
          backgroundColor: theme.colors.surfaceControl,
          borderWidth: bordered ? 1.5 : 0,
          borderColor: bordered ? theme.colors.borderStrong : theme.colors.transparent,
        },
        style,
      ]}
    >
      {canRenderImage && source ? (
        <AppImage
          source={source}
          contentFit="cover"
          onError={() => setFailedUri(uri)}
          style={styles.image}
          radius="full"
        />
      ) : initials ? (
        <AppText variant={textVariant} color="textPrimary" weight="semibold" align="center">
          {initials}
        </AppText>
      ) : (
        <User size={iconSize} color={theme.colors.textMuted} strokeWidth={1.6} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
