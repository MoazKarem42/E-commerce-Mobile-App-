import {
  BottomSheetBackdrop,
  type BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetScrollView,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import { X } from 'lucide-react-native';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

const BottomSheetInputContext = createContext(false);

export function useIsInsideBottomSheet(): boolean {
  return useContext(BottomSheetInputContext);
}

export interface AppBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  snapPoints?: (string | number)[];
  footer?: React.ReactNode;
  scrollable?: boolean;
  children: React.ReactNode;
}

function SheetHeader({
  title,
  subtitle,
  onClose,
}: {
  title?: string;
  subtitle?: string;
  onClose: () => void;
}) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();

  if (!title && !subtitle) {
    return null;
  }

  return (
    <View
      style={[
        styles.header,
        {
          borderBottomColor: theme.colors.border,
          borderBottomWidth: theme.sizing.borderWidth,
          paddingHorizontal: theme.spacing.screenPadding,
          paddingBottom: theme.spacing.md,
          gap: theme.spacing.sm,
        },
      ]}
    >
      <View style={[styles.headerText, { gap: theme.spacing.xxs }]}>
        {title ? (
          <AppText variant="sectionTitle" color="textPrimary">
            {title}
          </AppText>
        ) : null}
        {subtitle ? (
          <AppText variant="bodySmall" color="textSecondary">
            {subtitle}
          </AppText>
        ) : null}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('common.close')}
        hitSlop={theme.sizing.hitSlop.md}
        onPress={onClose}
        style={({ pressed }) => [
          styles.closeButton,
          {
            backgroundColor: theme.colors.surfaceControl,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.pill,
            opacity: pressed ? 0.72 : 1,
          },
        ]}
      >
        <X size={theme.sizing.iconSize.sm} color={theme.colors.textPrimary} />
      </Pressable>
    </View>
  );
}

function WebBottomSheet({
  visible,
  onClose,
  title,
  subtitle,
  footer,
  scrollable = true,
  children,
}: AppBottomSheetProps) {
  const { theme } = useAppTheme();
  const { direction } = useDirection();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  const innerContent = (
    <View
      style={{
        paddingHorizontal: theme.spacing.screenPadding,
        paddingTop: theme.spacing.md,
        paddingBottom: footer ? theme.spacing.md : Math.max(theme.spacing.xl, insets.bottom),
      }}
    >
      {children}
    </View>
  );

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View
        style={[
          styles.webBackdrop,
          {
            backgroundColor: theme.colors.overlay,
            direction,
          },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('common.close')}
          style={StyleSheet.absoluteFill}
          onPress={onClose}
        />

        <View
          accessibilityViewIsModal
          style={[
            styles.webSheet,
            theme.elevation.floating,
            {
              backgroundColor: theme.colors.surfaceElevated,
              borderColor: theme.colors.border,
              borderTopWidth: theme.sizing.borderWidth,
              borderStartWidth: theme.sizing.borderWidth,
              borderEndWidth: theme.sizing.borderWidth,
              borderTopStartRadius: theme.radius.sheet,
              borderTopEndRadius: theme.radius.sheet,
            },
          ]}
        >
          <View style={[styles.handleRow, { paddingVertical: theme.spacing.sm }]}>
            <View
              style={[
                styles.handle,
                {
                  backgroundColor: theme.colors.borderStrong,
                  borderRadius: theme.radius.pill,
                },
              ]}
            />
          </View>

          <SheetHeader title={title} subtitle={subtitle} onClose={onClose} />

          {scrollable ? (
            <ScrollView
              style={styles.webScroll}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {innerContent}
            </ScrollView>
          ) : (
            innerContent
          )}

          {footer ? (
            <View
              style={[
                styles.footer,
                {
                  borderTopColor: theme.colors.border,
                  borderTopWidth: theme.sizing.borderWidth,
                  paddingHorizontal: theme.spacing.screenPadding,
                  paddingTop: theme.spacing.md,
                  paddingBottom: Math.max(theme.spacing.md, insets.bottom),
                },
              ]}
            >
              {footer}
            </View>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

export function AppBottomSheet(props: AppBottomSheetProps) {
  if (Platform.OS === 'web') {
    return <WebBottomSheet {...props} />;
  }

  return <NativeBottomSheet {...props} />;
}

function NativeBottomSheet({
  visible,
  onClose,
  title,
  subtitle,
  snapPoints,
  footer,
  scrollable = true,
  children,
}: AppBottomSheetProps) {
  const { theme } = useAppTheme();
  const { direction } = useDirection();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const modalRef = useRef<BottomSheetModal>(null);
  const isPresentedRef = useRef(false);

  const hasExplicitSnapPoints = Boolean(snapPoints && snapPoints.length > 0);
  const resolvedSnapPoints = useMemo(
    () => (hasExplicitSnapPoints ? snapPoints : scrollable ? ['75%'] : undefined),
    [hasExplicitSnapPoints, scrollable, snapPoints],
  );
  const useDynamicSizing = !resolvedSnapPoints;
  const maxDynamicContentSize = useMemo(() => Math.round(windowHeight * 0.88), [windowHeight]);

  useEffect(() => {
    if (visible && !isPresentedRef.current) {
      isPresentedRef.current = true;
      modalRef.current?.present();
    } else if (!visible && isPresentedRef.current) {
      isPresentedRef.current = false;
      modalRef.current?.dismiss();
    }
  }, [visible]);

  const handleDismiss = useCallback(() => {
    if (isPresentedRef.current) {
      isPresentedRef.current = false;
      onClose();
    }
  }, [onClose]);

  const renderBackdrop = useCallback(
    (backdropProps: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...backdropProps}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        pressBehavior="close"
        opacity={theme.isDark ? 0.68 : 0.45}
      />
    ),
    [theme.isDark],
  );

  const bodyPaddingStyle = {
    paddingHorizontal: theme.spacing.screenPadding,
    paddingTop: theme.spacing.md,
    paddingBottom: footer ? theme.spacing.md : Math.max(theme.spacing.xl, insets.bottom),
  };

  const footerNode = footer ? (
    <View
      style={[
        styles.footer,
        {
          backgroundColor: theme.colors.surfaceElevated,
          borderTopColor: theme.colors.border,
          borderTopWidth: theme.sizing.borderWidth,
          paddingHorizontal: theme.spacing.screenPadding,
          paddingTop: theme.spacing.md,
          paddingBottom: Math.max(theme.spacing.md, insets.bottom),
        },
      ]}
    >
      {footer}
    </View>
  ) : null;

  return (
    <BottomSheetModal
      ref={modalRef}
      snapPoints={resolvedSnapPoints}
      enableDynamicSizing={useDynamicSizing}
      maxDynamicContentSize={useDynamicSizing ? maxDynamicContentSize : undefined}
      topInset={insets.top}
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
      android_keyboardInputMode="adjustResize"
      enablePanDownToClose
      onDismiss={handleDismiss}
      backdropComponent={renderBackdrop}
      backgroundStyle={{
        backgroundColor: theme.colors.surfaceElevated,
        borderTopStartRadius: theme.radius.sheet,
        borderTopEndRadius: theme.radius.sheet,
        borderTopWidth: theme.sizing.borderWidth,
        borderColor: theme.colors.border,
      }}
      handleIndicatorStyle={{
        backgroundColor: theme.colors.borderStrong,
        width: 36,
        height: 4,
      }}
    >
      <BottomSheetInputContext.Provider value>
        {scrollable ? (
          <View style={[styles.nativeContent, { direction }]}>
            <SheetHeader title={title} subtitle={subtitle} onClose={onClose} />
            <BottomSheetScrollView
              style={styles.scrollView}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={bodyPaddingStyle}
            >
              {children}
            </BottomSheetScrollView>
            {footerNode}
          </View>
        ) : (
          <BottomSheetView style={[styles.dynamicContent, { direction }]}>
            <SheetHeader title={title} subtitle={subtitle} onClose={onClose} />
            <View style={bodyPaddingStyle}>{children}</View>
            {footerNode}
          </BottomSheetView>
        )}
      </BottomSheetInputContext.Provider>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  webBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  webSheet: {
    width: '100%',
    maxHeight: '88%',
    overflow: 'hidden',
  },
  webScroll: {
    flexShrink: 1,
  },
  nativeContent: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  dynamicContent: {
    width: '100%',
  },
  handleRow: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  handle: {
    width: 36,
    height: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerText: {
    flex: 1,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    flexShrink: 0,
  },
});
