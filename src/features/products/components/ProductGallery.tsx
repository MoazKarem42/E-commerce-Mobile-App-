import React, { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  FlatList,
  I18nManager,
  type ListRenderItemInfo,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';

import { DiscountBadge } from '@/components/commerce/DiscountBadge';
import { AppImage } from '@/components/common/AppImage';
import { CarouselDots } from '@/components/ui/CarouselDots';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

import { PRODUCTS_DEFAULTS } from '../constants';

export interface ProductGalleryProps {
  images: readonly string[];
  discountPercent?: number;
  productTitle?: string;
}

export function ProductGallery({ images, discountPercent, productTitle }: ProductGalleryProps) {
  const { theme } = useAppTheme();
  const { isRTL } = useDirection();
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const [activeIndex, setActiveIndex] = useState(0);

  const slideWidth = Math.max(width, 1);
  const hasDiscount = discountPercent !== undefined && discountPercent > 0;

  const keyExtractor = useCallback((item: string, index: number) => `${item}-${index}`, []);

  const getItemLayout = useCallback(
    (_: ArrayLike<string> | null | undefined, index: number) => ({
      length: slideWidth,
      offset: slideWidth * index,
      index,
    }),
    [slideWidth],
  );

  // Android native RTL HorizontalScrollView starts from the rightmost offset when synced.
  const handleMomentumScrollEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (images.length <= 1) {
        setActiveIndex(0);
        return;
      }
      const maxOffset = (images.length - 1) * slideWidth;
      const offsetX = Math.max(0, Math.min(maxOffset, Math.abs(event.nativeEvent.contentOffset.x)));
      const rawIndex = Math.round(offsetX / slideWidth);
      const shouldReverseIndex =
        Platform.OS === 'android' && I18nManager.isRTL && isRTL === I18nManager.isRTL;
      const nextIndex = shouldReverseIndex ? images.length - 1 - rawIndex : rawIndex;
      setActiveIndex(Math.max(0, Math.min(images.length - 1, nextIndex)));
    },
    [images.length, isRTL, slideWidth],
  );

  const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<string>) => {
      const a11yLabel = t('productDetails.a11y.galleryImage', {
        index: index + 1,
        total: images.length,
      });

      return (
        <View style={{ width: slideWidth, height: PRODUCTS_DEFAULTS.GALLERY_HEIGHT }}>
          <AppImage
            source={{ uri: item }}
            contentFit="cover"
            accessibilityLabel={productTitle ? `${productTitle} — ${a11yLabel}` : a11yLabel}
            style={styles.slideImage}
          />
        </View>
      );
    },
    [images.length, productTitle, slideWidth, t],
  );

  return (
    <View
      style={[
        styles.container,
        {
          height: PRODUCTS_DEFAULTS.GALLERY_HEIGHT,
          backgroundColor: theme.colors.surfaceControl,
        },
      ]}
    >
      {images.length > 0 ? (
        <FlatList
          data={images}
          keyExtractor={keyExtractor}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          getItemLayout={getItemLayout}
          onMomentumScrollEnd={handleMomentumScrollEnd}
          renderItem={renderItem}
        />
      ) : (
        <AppImage style={styles.slideImage} />
      )}

      {hasDiscount ? (
        <View
          pointerEvents="none"
          style={[
            styles.discountOverlay,
            {
              top: theme.spacing.md,
              start: theme.spacing.screenPadding,
            },
          ]}
        >
          <DiscountBadge
            variant="subtle"
            size="md"
            discountPercent={discountPercent}
            label={t('productDetails.discountOff', { percent: discountPercent })}
          />
        </View>
      ) : null}

      {images.length > 1 ? (
        <View
          pointerEvents="none"
          style={[
            styles.dotsOverlay,
            {
              bottom: theme.spacing.md,
            },
          ]}
        >
          <CarouselDots count={images.length} activeIndex={activeIndex} size="sm" />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    width: '100%',
    overflow: 'hidden',
  },
  slideImage: {
    width: '100%',
    height: '100%',
  },
  discountOverlay: {
    position: 'absolute',
  },
  dotsOverlay: {
    position: 'absolute',
    start: 0,
    end: 0,
    alignItems: 'center',
  },
});
