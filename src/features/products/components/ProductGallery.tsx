import React, { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  FlatList,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';

import { DiscountBadge } from '@/components/commerce/DiscountBadge';
import { AppImage } from '@/components/common/AppImage';
import { CarouselDots } from '@/components/ui/CarouselDots';
import { useAppTheme } from '@/hooks/useAppTheme';

import { PRODUCTS_DEFAULTS } from '../constants';

export interface ProductGalleryProps {
  images: readonly string[];
  discountPercent?: number;
  productTitle?: string;
}

export function ProductGallery({ images, discountPercent, productTitle }: ProductGalleryProps) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const [activeIndex, setActiveIndex] = useState(0);

  const slideWidth = Math.max(width, 1);
  const hasDiscount = discountPercent !== undefined && discountPercent > 0;

  const getItemLayout = useCallback(
    (_: ArrayLike<string> | null | undefined, index: number) => ({
      length: slideWidth,
      offset: slideWidth * index,
      index,
    }),
    [slideWidth],
  );

  const handleMomentumScrollEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offsetX = Math.max(0, event.nativeEvent.contentOffset.x);
      const nextIndex = Math.round(offsetX / slideWidth);
      const bounded = Math.max(0, Math.min(images.length - 1, nextIndex));
      setActiveIndex(bounded);
    },
    [images.length, slideWidth],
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
          keyExtractor={(item, index) => `${item}-${index}`}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          getItemLayout={getItemLayout}
          onMomentumScrollEnd={handleMomentumScrollEnd}
          renderItem={({ item, index }) => (
            <View style={{ width: slideWidth, height: PRODUCTS_DEFAULTS.GALLERY_HEIGHT }}>
              <AppImage
                source={{ uri: item }}
                contentFit="cover"
                accessibilityLabel={
                  productTitle
                    ? `${productTitle} — ${t('productDetails.a11y.galleryImage', {
                        index: index + 1,
                        total: images.length,
                      })}`
                    : t('productDetails.a11y.galleryImage', {
                        index: index + 1,
                        total: images.length,
                      })
                }
                style={styles.slideImage}
              />
            </View>
          )}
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
