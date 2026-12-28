export const FONT_NAMES = {
  displaySemiBold: 'AfacadFlux-SemiBold',
  displayBold: 'AfacadFlux-Bold',
  uiRegular: 'InstrumentSans-Regular',
  uiMedium: 'InstrumentSans-Medium',
  uiSemiBold: 'InstrumentSans-SemiBold',
  uiBold: 'InstrumentSans-Bold',
  arabicRegular: 'IBMPlexSansArabic-Regular',
  arabicMedium: 'IBMPlexSansArabic-Medium',
  arabicSemiBold: 'IBMPlexSansArabic-SemiBold',
  arabicBold: 'IBMPlexSansArabic-Bold',
} as const;

export type FontName = (typeof FONT_NAMES)[keyof typeof FONT_NAMES];

export const FONT_ASSETS = {
  [FONT_NAMES.displaySemiBold]: require('../../assets/fonts/AfacadFlux-SemiBold.ttf'),
  [FONT_NAMES.displayBold]: require('../../assets/fonts/AfacadFlux-Bold.ttf'),
  [FONT_NAMES.uiRegular]: require('../../assets/fonts/InstrumentSans-Regular.ttf'),
  [FONT_NAMES.uiMedium]: require('../../assets/fonts/InstrumentSans-Medium.ttf'),
  [FONT_NAMES.uiSemiBold]: require('../../assets/fonts/InstrumentSans-SemiBold.ttf'),
  [FONT_NAMES.uiBold]: require('../../assets/fonts/InstrumentSans-Bold.ttf'),
  [FONT_NAMES.arabicRegular]: require('../../assets/fonts/IBMPlexSansArabic-Regular.ttf'),
  [FONT_NAMES.arabicMedium]: require('../../assets/fonts/IBMPlexSansArabic-Medium.ttf'),
  [FONT_NAMES.arabicSemiBold]: require('../../assets/fonts/IBMPlexSansArabic-SemiBold.ttf'),
  [FONT_NAMES.arabicBold]: require('../../assets/fonts/IBMPlexSansArabic-Bold.ttf'),
} as const;
