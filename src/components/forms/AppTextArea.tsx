import { BottomSheetTextInput } from '@gorhom/bottom-sheet';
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
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { resolveTextStyle } from '@/theme';

import { AppField } from './AppField';

export interface AppTextAreaProps extends TextInputProps {
  label?: string;
  labelAction?: React.ReactNode;
  helperText?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  showCounter?: boolean;
  minHeight?: number;
  containerStyle?: StyleProp<ViewStyle>;
}

export const AppTextArea = forwardRef<ComponentRef<typeof TextInput>, AppTextAreaProps>(
  function AppTextArea(
    {
      label,
      labelAction,
      helperText,
      error,
      required = false,
      disabled = false,
      readOnly = false,
      showCounter = true,
      minHeight,
      maxLength,
      value,
      editable,
      onFocus,
      onBlur,
      style,
      containerStyle,
      ...rest
    },
    ref,
  ) {
    const { theme } = useAppTheme();
    const { language, textAlign, writingDirection } = useDirection();
    const isInsideSheet = useIsInsideBottomSheet();
    const [isFocused, setIsFocused] = useState(false);

    const InputComponent =
      Platform.OS !== 'web' && isInsideSheet
        ? (BottomSheetTextInput as unknown as typeof TextInput)
        : TextInput;

    const hasError = Boolean(error);
    const isEditable = !disabled && !readOnly && (editable ?? true);
    const inputTextStyle = resolveTextStyle('body', language);
    const currentLength = value?.length ?? 0;

    const counterNode =
      showCounter && maxLength ? (
        <AppText variant="caption" color="textMuted" tabularNums>
          {`${currentLength}/${maxLength}`}
        </AppText>
      ) : null;

    const resolvedLabelAction = labelAction ?? counterNode;

    return (
      <AppField
        label={label}
        required={required}
        labelAction={resolvedLabelAction}
        error={error}
        helperText={helperText}
        style={containerStyle}
      >
        <View
          style={[
            styles.wrapper,
            {
              minHeight: minHeight ?? theme.sizing.inputHeight.textAreaMin,
              backgroundColor: readOnly ? theme.colors.surfaceCard : theme.colors.surfaceControl,
              borderColor: hasError
                ? theme.colors.borderError
                : isFocused && isEditable
                  ? theme.colors.borderFocus
                  : theme.colors.borderStrong,
              borderRadius: theme.radius.input,
              padding: theme.spacing.md,
              opacity: disabled ? 0.55 : 1,
            },
          ]}
        >
          <InputComponent
            ref={ref}
            multiline
            textAlignVertical="top"
            value={value}
            maxLength={maxLength}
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
                color: readOnly
                  ? theme.colors.textMuted
                  : disabled
                    ? theme.colors.textDisabled
                    : theme.colors.textPrimary,
                fontFamily: inputTextStyle.fontFamily,
                fontSize: inputTextStyle.fontSize,
                lineHeight: inputTextStyle.lineHeight,
                letterSpacing: inputTextStyle.letterSpacing,
                textAlign,
                writingDirection,
              },
              style,
            ]}
            {...rest}
          />
        </View>
      </AppField>
    );
  },
);

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    borderWidth: 1,
  },
  input: {
    flex: 1,
    padding: 0,
  },
});
