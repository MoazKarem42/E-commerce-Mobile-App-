import {
  BottomSheetBackdrop,
  type BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetScrollView,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import { X } from 'lucide-react-native';
import React, { useCallback, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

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
          paddingHorizontal: theme.spacing.screenPadding,
          paddingBottom: theme.spacing.md,
          gap: theme.spacing.sm,
        },
      ]}
    >
      <View style={styles.headerText}>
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
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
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
              backgroundColor: theme.colors.surfaceCard,
              borderColor: theme.colors.border,
              borderTopLeftRadius: theme.radius.sheet,
              borderTopRightRadius: theme.radius.sheet,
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
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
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
  const modalRef = useRef<BottomSheetModal>(null);
  const isPresentedRef = useRef(false);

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
        opacity={0.68}
      />
    ),
    [],
  );

  const bodyPaddingStyle = {
    paddingHorizontal: theme.spacing.screenPadding,
    paddingTop: theme.spacing.md,
    paddingBottom: footer ? theme.spacing.md : Math.max(theme.spacing.xl, insets.bottom),
  };

  return (
    <BottomSheetModal
      ref={modalRef}
      snapPoints={snapPoints}
      enableDynamicSizing={!snapPoints}
      enablePanDownToClose
      onDismiss={handleDismiss}
      backdropComponent={renderBackdrop}
      backgroundStyle={{
        backgroundColor: theme.colors.surfaceCard,
        borderTopLeftRadius: theme.radius.sheet,
        borderTopRightRadius: theme.radius.sheet,
        borderTopWidth: 1,
        borderColor: theme.colors.border,
      }}
      handleIndicatorStyle={{
        backgroundColor: theme.colors.borderStrong,
        width: 36,
        height: 4,
      }}
    >
      <View style={[styles.nativeContent, { direction }]}>
        <SheetHeader title={title} subtitle={subtitle} onClose={onClose} />

        {scrollable ? (
          <BottomSheetScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={bodyPaddingStyle}
          >
            {children}
          </BottomSheetScrollView>
        ) : (
          <BottomSheetView style={bodyPaddingStyle}>{children}</BottomSheetView>
        )}

        {footer ? (
          <View
            style={[
              styles.footer,
              {
                borderTopColor: theme.colors.border,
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
    maxHeight: '85%',
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    overflow: 'hidden',
  },
  nativeContent: {
    flex: 1,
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
    borderBottomWidth: 1,
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    borderTopWidth: 1,
  },
});
