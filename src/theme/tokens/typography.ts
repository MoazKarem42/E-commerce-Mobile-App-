import type { TextStyle } from 'react-native';

import { FONT_NAMES } from '../fonts';
import type { AppLanguage } from '@/types/common';

export interface FontFamilySet {
  regular: string;
  medium: string;
  semibold: string;
  bold: string;
  displaySemiBold: string;
  displayBold: string;
}

export const fontFamilies: Record<AppLanguage, FontFamilySet> = {
  en: {
    regular: FONT_NAMES.uiRegular,
    medium: FONT_NAMES.uiMedium,
    semibold: FONT_NAMES.uiSemiBold,
    bold: FONT_NAMES.uiBold,
    displaySemiBold: FONT_NAMES.displaySemiBold,
    displayBold: FONT_NAMES.displayBold,
  },
  ar: {
    regular: FONT_NAMES.arabicRegular,
    medium: FONT_NAMES.arabicMedium,
    semibold: FONT_NAMES.arabicSemiBold,
    bold: FONT_NAMES.arabicBold,
    displaySemiBold: FONT_NAMES.arabicSemiBold,
    displayBold: FONT_NAMES.arabicBold,
  },
};

export type TypographyWeight = 'regular' | 'medium' | 'semibold' | 'bold';

export type TypographyVariant =
  | 'display'
  | 'screenTitle'
  | 'h1'
  | 'sectionTitle'
  | 'h2'
  | 'subheading'
  | 'h3'
  | 'title'
  | 'bodyLarge'
  | 'body'
  | 'bodyMedium'
  | 'bodySmall'
  | 'caption'
  | 'label'
  | 'button'
  | 'price'
  | 'priceLarge'
  | 'numericEmphasis'
  | 'overline';

interface TypographySpec {
  fontSize: number;
  enLineHeight: number;
  arLineHeight: number;
  role: 'display' | 'ui';
  weight: TypographyWeight;
  enLetterSpacing?: number;
  tabularNums?: boolean;
  uppercaseInEn?: boolean;
}

export const typographySpecs: Record<TypographyVariant, TypographySpec> = {
  display: {
    fontSize: 28,
    enLineHeight: 34,
    arLineHeight: 38,
    role: 'display',
    weight: 'bold',
    enLetterSpacing: -0.4,
  },
  screenTitle: {
    fontSize: 24,
    enLineHeight: 30,
    arLineHeight: 34,
    role: 'display',
    weight: 'bold',
    enLetterSpacing: -0.2,
  },
  h1: {
    fontSize: 24,
    enLineHeight: 30,
    arLineHeight: 34,
    role: 'display',
    weight: 'bold',
    enLetterSpacing: -0.2,
  },
  sectionTitle: {
    fontSize: 20,
    enLineHeight: 26,
    arLineHeight: 28,
    role: 'display',
    weight: 'semibold',
    enLetterSpacing: -0.1,
  },
  h2: {
    fontSize: 20,
    enLineHeight: 26,
    arLineHeight: 28,
    role: 'display',
    weight: 'semibold',
    enLetterSpacing: -0.1,
  },
  subheading: {
    fontSize: 17,
    enLineHeight: 22,
    arLineHeight: 24,
    role: 'ui',
    weight: 'semibold',
  },
  h3: {
    fontSize: 17,
    enLineHeight: 22,
    arLineHeight: 24,
    role: 'ui',
    weight: 'semibold',
  },
  title: {
    fontSize: 15,
    enLineHeight: 20,
    arLineHeight: 22,
    role: 'ui',
    weight: 'semibold',
  },
  bodyLarge: {
    fontSize: 15,
    enLineHeight: 22,
    arLineHeight: 24,
    role: 'ui',
    weight: 'regular',
  },
  body: {
    fontSize: 14,
    enLineHeight: 20,
    arLineHeight: 22,
    role: 'ui',
    weight: 'regular',
  },
  bodyMedium: {
    fontSize: 14,
    enLineHeight: 20,
    arLineHeight: 22,
    role: 'ui',
    weight: 'regular',
  },
  bodySmall: {
    fontSize: 12,
    enLineHeight: 18,
    arLineHeight: 20,
    role: 'ui',
    weight: 'regular',
  },
  caption: {
    fontSize: 12,
    enLineHeight: 16,
    arLineHeight: 18,
    role: 'ui',
    weight: 'medium',
  },
  label: {
    fontSize: 12,
    enLineHeight: 16,
    arLineHeight: 18,
    role: 'ui',
    weight: 'medium',
  },
  button: {
    fontSize: 14,
    enLineHeight: 18,
    arLineHeight: 20,
    role: 'ui',
    weight: 'semibold',
  },
  price: {
    fontSize: 15,
    enLineHeight: 20,
    arLineHeight: 22,
    role: 'ui',
    weight: 'semibold',
    tabularNums: true,
  },
  priceLarge: {
    fontSize: 24,
    enLineHeight: 30,
    arLineHeight: 34,
    role: 'display',
    weight: 'bold',
    tabularNums: true,
  },
  numericEmphasis: {
    fontSize: 24,
    enLineHeight: 30,
    arLineHeight: 34,
    role: 'display',
    weight: 'bold',
    tabularNums: true,
  },
  overline: {
    fontSize: 12,
    enLineHeight: 14,
    arLineHeight: 16,
    role: 'ui',
    weight: 'medium',
    enLetterSpacing: 0.3,
    uppercaseInEn: true,
  },
};

export interface ResolveTextStyleOptions {
  weight?: TypographyWeight;
  tabularNums?: boolean;
}

export function resolveFontFamily(
  language: AppLanguage,
  weight: TypographyWeight,
  role: 'display' | 'ui' = 'ui',
): string {
  const familySet = fontFamilies[language];
  if (role === 'display') {
    return weight === 'bold' ? familySet.displayBold : familySet.displaySemiBold;
  }
  return familySet[weight];
}

// Omit fontWeight when custom fontFamily is assigned to avoid Android synthetic bolding.
export function resolveTextStyle(
  variant: TypographyVariant,
  language: AppLanguage,
  options?: ResolveTextStyleOptions,
): TextStyle {
  const spec = typographySpecs[variant];
  const isArabic = language === 'ar';
  const weight = options?.weight ?? spec.weight;
  const useTabular = options?.tabularNums ?? spec.tabularNums ?? false;

  return {
    fontFamily: resolveFontFamily(language, weight, spec.role),
    fontSize: spec.fontSize,
    lineHeight: isArabic ? spec.arLineHeight : spec.enLineHeight,
    letterSpacing: isArabic ? 0 : (spec.enLetterSpacing ?? 0),
    ...(useTabular ? { fontVariant: ['tabular-nums'] as TextStyle['fontVariant'] } : {}),
    ...(spec.uppercaseInEn && !isArabic ? { textTransform: 'uppercase' as const } : {}),
  };
}

export type TypographyScale = Record<TypographyVariant, TextStyle>;

export const typography: TypographyScale = {
  display: resolveTextStyle('display', 'en'),
  screenTitle: resolveTextStyle('screenTitle', 'en'),
  h1: resolveTextStyle('h1', 'en'),
  sectionTitle: resolveTextStyle('sectionTitle', 'en'),
  h2: resolveTextStyle('h2', 'en'),
  subheading: resolveTextStyle('subheading', 'en'),
  h3: resolveTextStyle('h3', 'en'),
  title: resolveTextStyle('title', 'en'),
  bodyLarge: resolveTextStyle('bodyLarge', 'en'),
  body: resolveTextStyle('body', 'en'),
  bodyMedium: resolveTextStyle('bodyMedium', 'en'),
  bodySmall: resolveTextStyle('bodySmall', 'en'),
  caption: resolveTextStyle('caption', 'en'),
  label: resolveTextStyle('label', 'en'),
  button: resolveTextStyle('button', 'en'),
  price: resolveTextStyle('price', 'en'),
  priceLarge: resolveTextStyle('priceLarge', 'en'),
  numericEmphasis: resolveTextStyle('numericEmphasis', 'en'),
  overline: resolveTextStyle('overline', 'en'),
};
