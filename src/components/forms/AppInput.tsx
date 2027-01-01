import { BottomSheetTextInput } from '@gorhom/bottom-sheet';
import { Lock, type LucideIcon } from 'lucide-react-native';
import React, { type ComponentRef, forwardRef, useState } from 'react';
import {
  Platform,
  type StyleProp,
  StyleSheet,
  TextInput,
  type TextInputProps,
  View,
  type ViewStyle,
} from 'react-native';

import { useIsInsideBottomSheet } from '@/components/feedback/AppBottomSheet';
import type { TextColorToken } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { resolveTextStyle } from '@/theme';

import { AppField } from './AppField';

export type InputAdornment = React.ReactNode | LucideIcon;

export interface AppInputProps extends TextInputProps {
  label?: string;
  labelColor?: TextColorToken;
  labelAction?: React.ReactNode;
  helperText?: string;
  error?: string;
  errorMessage?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  showReadOnlyLock?: boolean;
  forceLTR?: boolean;
  startIcon?: InputAdornment;
  endIcon?: InputAdornment;
  containerStyle?: StyleProp<ViewStyle>;
  inputWrapperStyle?: StyleProp<ViewStyle>;
}

function renderAdornment(
  adornment: InputAdornment | undefined,
  size: number,
  color: string,
): React.ReactNode {
  if (!adornment) {
    return null;
  }
  if (React.isValidElement(adornment)) {
    return adornment;
  }
  if (
    typeof adornment === 'function' ||
    (typeof adornment === 'object' && '$$typeof' in (adornment as object))
  ) {
    const Icon = adornment as LucideIcon;
    return <Icon size={size} color={color} strokeWidth={1.75} />;
  }
  return adornment;
}

export const AppInput = forwardRef<ComponentRef<typeof TextInput>, AppInputProps>(function AppInput(
  {
    label,
    labelColor,
    labelAction,
    helperText,
    error,
    errorMessage,
    required = false,
    disabled = false,
    readOnly = false,
    showReadOnlyLock = true,
    forceLTR = false,
    startIcon,
    endIcon,
    editable,
    onFocus,
    onBlur,
    style,
    containerStyle,
    inputWrapperStyle,
    ...rest
  },
  ref,
) {
  const { theme } = useAppTheme();
  const { language, rowDirection, textAlign, ltrTextAlign, writingDirection } = useDirection();
  const isInsideSheet = useIsInsideBottomSheet();
  const [isFocused, setIsFocused] = useState(false);

  const InputComponent =
    Platform.OS !== 'web' && isInsideSheet
      ? (BottomSheetTextInput as unknown as typeof TextInput)
      : TextInput;

  const resolvedError = error ?? errorMessage;
  const hasError = Boolean(resolvedError);
  const isEditable = !disabled && !readOnly && (editable ?? true);
  const inputTextStyle = resolveTextStyle('body', language);

  const backgroundColor = readOnly ? theme.colors.surfaceCard : theme.colors.surfaceControl;
  const borderColor = hasError
    ? theme.colors.borderError
    : isFocused && isEditable
      ? theme.colors.borderFocus
      : theme.colors.borderStrong;
  const iconColor = hasError
    ? theme.colors.error
    : isFocused && isEditable
      ? theme.colors.textPrimary
      : theme.colors.textMuted;
  const textColor = readOnly
    ? theme.colors.textMuted
    : disabled
      ? theme.colors.textDisabled
      : theme.colors.textPrimary;

  const trailingNode =
    endIcon !== undefined
      ? renderAdornment(endIcon, theme.sizing.iconSize.md, iconColor)
      : readOnly && showReadOnlyLock
        ? renderAdornment(Lock, theme.sizing.iconSize.sm, theme.colors.textMuted)
        : null;

  return (
    <AppField
      label={label}
      labelColor={labelColor}
      required={required}
      labelAction={labelAction}
      error={resolvedError}
      helperText={helperText}
      style={containerStyle}
    >
      <View
        style={[
          styles.wrapper,
          {
            minHeight: theme.sizing.inputHeight.md,
            flexDirection: rowDirection,
            direction: forceLTR ? 'ltr' : undefined,
            backgroundColor,
            borderColor,
            borderWidth: theme.sizing.borderWidth,
            borderRadius: theme.radius.input,
            paddingHorizontal: theme.spacing.md,
            gap: theme.spacing.sm,
            opacity: disabled ? 0.55 : 1,
          },
          inputWrapperStyle,
        ]}
      >
        {startIcon ? (
          <View style={styles.adornment}>
            {renderAdornment(startIcon, theme.sizing.iconSize.md, iconColor)}
          </View>
        ) : null}

        <InputComponent
          ref={ref}
          editable={isEditable}
          placeholderTextColor={theme.colors.textMuted}
          onFocus={(event) => {
            setIsFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setIsFocused(false);
            onBlur?.(event);
          }}
          accessibilityState={{ disabled }}
          style={[
            styles.input,
            {
              color: textColor,
              fontFamily: inputTextStyle.fontFamily,
              fontSize: inputTextStyle.fontSize,
              letterSpacing: inputTextStyle.letterSpacing,
              paddingVertical: theme.spacing.sm,
              textAlign: forceLTR ? ltrTextAlign : textAlign,
              writingDirection: forceLTR ? 'ltr' : writingDirection,
            },
            style,
          ]}
          {...rest}
        />

        {trailingNode ? <View style={styles.adornment}>{trailingNode}</View> : null}
      </View>
    </AppField>
  );
});

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    minHeight: 44,
  },
  adornment: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
