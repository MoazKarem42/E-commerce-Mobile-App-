export const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  xs2: 6,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  section: 24,
  screenPadding: 16,
  cardPadding: 16,
  cardPaddingCompact: 12,
  formGap: 16,
  listGap: 12,
  inlineGap: 8,
} as const;

export type SpacingToken = keyof typeof spacing;
