import type { TextStyle, ViewStyle } from 'react-native';

import { useLocalizationContext } from '@/providers/LocalizationProvider';

export interface DirectionHelpers {
  language: 'en' | 'ar';
  direction: 'ltr' | 'rtl';
  isRTL: boolean;
  requiresNativeReload: boolean;
  rowDirection: ViewStyle['flexDirection'];
  textAlign: TextStyle['textAlign'];
  alignStart: ViewStyle['alignItems'];
  alignEnd: ViewStyle['alignItems'];
  changeLanguage: (language: 'en' | 'ar') => Promise<void>;
}

/**
 * Provides runtime-reactive RTL/LTR helpers so layouts flip cleanly
 * immediately when switching between English and Arabic.
 */
export function useDirection(): DirectionHelpers {
  const { language, direction, isRTL, requiresNativeReload, changeLanguage } =
    useLocalizationContext();

  return {
    language,
    direction,
    isRTL,
    requiresNativeReload,
    rowDirection: isRTL ? 'row-reverse' : 'row',
    textAlign: isRTL ? 'right' : 'left',
    alignStart: isRTL ? 'flex-end' : 'flex-start',
    alignEnd: isRTL ? 'flex-start' : 'flex-end',
    changeLanguage,
  };
}
