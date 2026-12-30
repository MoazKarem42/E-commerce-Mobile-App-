import {
  Cable,
  Camera,
  Gamepad2,
  Grid2x2,
  Headphones,
  Laptop,
  type LucideIcon,
  Monitor,
  Smartphone,
  Tablet,
  Watch,
} from 'lucide-react-native';

const CATEGORY_ICON_RULES: readonly { keywords: readonly string[]; icon: LucideIcon }[] = [
  { keywords: ['phone', 'mobile', 'smart'], icon: Smartphone },
  { keywords: ['laptop', 'pc', 'computer', 'mac'], icon: Laptop },
  { keywords: ['audio', 'headphone', 'earbud', 'speaker'], icon: Headphones },
  { keywords: ['watch', 'wearable'], icon: Watch },
  { keywords: ['camera', 'photo'], icon: Camera },
  { keywords: ['gaming', 'console'], icon: Gamepad2 },
  { keywords: ['tv', 'screen', 'display', 'monitor'], icon: Monitor },
  { keywords: ['tablet', 'ipad'], icon: Tablet },
  { keywords: ['accessor', 'cable', 'charger', 'power'], icon: Cable },
];

export function resolveCategoryIcon(nameOrSlug: string): LucideIcon {
  const normalized = nameOrSlug.trim().toLowerCase();
  if (!normalized) {
    return Grid2x2;
  }

  for (const rule of CATEGORY_ICON_RULES) {
    if (rule.keywords.some((keyword) => normalized.includes(keyword))) {
      return rule.icon;
    }
  }

  return Grid2x2;
}
