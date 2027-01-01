export const sizing = {
  minTouchTarget: 44,
  buttonHeight: {
    sm: 40,
    md: 44,
    lg: 48,
  },
  inputHeight: {
    search: 44,
    md: 48,
    textAreaMin: 108,
  },
  iconSize: {
    xs: 14,
    sm: 16,
    md: 18,
    lg: 20,
    xl: 24,
    xxl: 28,
    hero: 36,
  },
  iconStroke: {
    regular: 1.75,
    emphasis: 2,
  },
  avatarSize: {
    sm: 36,
    md: 56,
    lg: 64,
  },
  thumbnailSize: {
    sm: 56,
    md: 64,
    lg: 80,
    xl: 96,
  },
  headerHeight: 56,
  tabBarHeight: 64,
  screenPadding: 16,
  maxContentWidth: 640,
  productImageRatio: {
    card: 1,
    hero: 1.35,
    journal: 1.78,
  },
  borderWidth: 1,
  hitSlop: {
    sm: { top: 6, right: 6, bottom: 6, left: 6 },
    md: { top: 8, right: 8, bottom: 8, left: 8 },
    lg: { top: 12, right: 12, bottom: 12, left: 12 },
  },
} as const;

export const iconSizes = {
  xs: sizing.iconSize.xs,
  sm: sizing.iconSize.sm,
  md: sizing.iconSize.md,
  lg: sizing.iconSize.lg,
  xl: sizing.iconSize.xl,
  xxl: sizing.iconSize.xxl,
  hero: sizing.iconSize.hero,
} as const;

export const componentDimensions = {
  minTouchTarget: sizing.minTouchTarget,
  buttonHeightSm: sizing.buttonHeight.sm,
  buttonHeightMd: sizing.buttonHeight.md,
  buttonHeightLg: sizing.buttonHeight.lg,
  inputHeight: sizing.inputHeight.md,
  headerHeight: sizing.headerHeight,
  tabBarHeight: sizing.tabBarHeight,
  borderWidth: sizing.borderWidth,
  hitSlop: sizing.hitSlop.md,
} as const;
