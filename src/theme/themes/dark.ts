import { darkColors } from '../tokens/colors';
import { darkElevation } from '../tokens/elevation';
import { motion } from '../tokens/motion';
import { radius } from '../tokens/radius';
import { componentDimensions, iconSizes, sizing } from '../tokens/sizing';
import { spacing } from '../tokens/spacing';
import { fontFamilies, typography } from '../tokens/typography';

export const darkTheme = {
  mode: 'dark' as const,
  isDark: true,
  colors: darkColors,
  typography,
  fontFamilies,
  spacing,
  radius,
  elevation: darkElevation,
  sizing,
  iconSizes,
  dimensions: componentDimensions,
  motion,
};
