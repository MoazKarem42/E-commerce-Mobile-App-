import { lightColors } from '../tokens/colors';
import { lightElevation } from '../tokens/elevation';
import { motion } from '../tokens/motion';
import { radius } from '../tokens/radius';
import { componentDimensions, iconSizes, sizing } from '../tokens/sizing';
import { spacing } from '../tokens/spacing';
import { fontFamilies, typography } from '../tokens/typography';

export const lightTheme = {
  mode: 'light' as const,
  isDark: false,
  colors: lightColors,
  typography,
  fontFamilies,
  spacing,
  radius,
  elevation: lightElevation,
  sizing,
  iconSizes,
  dimensions: componentDimensions,
  motion,
};
