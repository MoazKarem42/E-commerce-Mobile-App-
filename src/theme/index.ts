import type { ThemeMode } from '@/types/common';

import { darkTheme } from './themes/dark';
import { lightTheme } from './themes/light';
import type { ThemeColors } from './tokens/colors';
import type { darkElevation } from './tokens/elevation';
import type { motion } from './tokens/motion';
import type { radius } from './tokens/radius';
import type { componentDimensions, iconSizes, sizing } from './tokens/sizing';
import type { spacing } from './tokens/spacing';
import type { fontFamilies, typography } from './tokens/typography';

export interface AppTheme {
  mode: ThemeMode;
  isDark: boolean;
  colors: ThemeColors;
  typography: typeof typography;
  fontFamilies: typeof fontFamilies;
  spacing: typeof spacing;
  radius: typeof radius;
  elevation: typeof darkElevation;
  sizing: typeof sizing;
  iconSizes: typeof iconSizes;
  dimensions: typeof componentDimensions;
  motion: typeof motion;
}

export { darkTheme, lightTheme };

export function getTheme(mode: ThemeMode): AppTheme {
  return mode === 'light' ? lightTheme : darkTheme;
}

export { FONT_ASSETS, FONT_NAMES, type FontName } from './fonts';
export { ACCENT_PALETTE, darkColors, lightColors, type ThemeColors } from './tokens/colors';
export { darkElevation, elevation, lightElevation, type ElevationLevel } from './tokens/elevation';
export { motion, type MotionTokens } from './tokens/motion';
export { radius, type RadiusToken } from './tokens/radius';
export { componentDimensions, iconSizes, sizing } from './tokens/sizing';
export { spacing, type SpacingToken } from './tokens/spacing';
export {
  fontFamilies,
  resolveFontFamily,
  resolveTextStyle,
  typography,
  typographySpecs,
  type FontFamilySet,
  type ResolveTextStyleOptions,
  type TypographyScale,
  type TypographyVariant,
  type TypographyWeight,
} from './tokens/typography';
