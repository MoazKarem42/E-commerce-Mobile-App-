import { useMemo } from 'react';
import { Platform, type TextStyle, type ViewStyle } from 'react-native';

import { useLocalizationContext } from '@/providers/LocalizationProvider';
import type { AppLanguage, TextDirection } from '@/types/common';

export interface DirectionHelpers {
  language: AppLanguage;
  direction: TextDirection;
  writingDirection: TextDirection;
  isRTL: boolean;
  isNativeRtlSynced: boolean;
  requiresNativeReload: boolean;
  rowDirection: ViewStyle['flexDirection'];
  textAlign: TextStyle['textAlign'];
  alignStart: ViewStyle['alignItems'];
  alignEnd: ViewStyle['alignItems'];
  iconMirrorStyle: ViewStyle | undefined;
  changeLanguage: (language: AppLanguage) => Promise<void>;
}

const MIRROR_STYLE: ViewStyle = { transform: [{ scaleX: -1 }] };

// Ancestor containers set `direction`, so flex row/start/end stay logical and never double-flip.
export function useDirection(): DirectionHelpers {
  const { language, direction, isRTL, isNativeRtlSynced, requiresNativeReload, changeLanguage } =
    useLocalizationContext();

  return useMemo<DirectionHelpers>(() => {
    const resolvedTextAlign: TextStyle['textAlign'] =
      Platform.OS === 'web'
        ? isRTL
          ? 'right'
          : 'left'
        : isNativeRtlSynced
          ? 'left'
          : isRTL
            ? 'right'
            : 'left';

    return {
      language,
      direction,
      writingDirection: direction,
      isRTL,
      isNativeRtlSynced,
      requiresNativeReload,
      rowDirection: 'row',
      textAlign: resolvedTextAlign,
      alignStart: 'flex-start',
      alignEnd: 'flex-end',
      iconMirrorStyle: isRTL ? MIRROR_STYLE : undefined,
      changeLanguage,
    };
  }, [changeLanguage, direction, isNativeRtlSynced, isRTL, language, requiresNativeReload]);
}
