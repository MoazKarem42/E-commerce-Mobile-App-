export const radius = {
  none: 0,
  xs: 4,
  sm: 6,
  md: 10,
  lg: 14,
  xl: 18,
  control: 8,
  input: 8,
  button: 8,
  badge: 6,
  card: 14,
  sheet: 18,
  dialog: 14,
  surfaceLarge: 18,
  pill: 9999,
  full: 9999,
} as const;

export type RadiusToken = keyof typeof radius;
