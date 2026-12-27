import React from 'react';
import { StyleSheet, TextInput, type TextInputProps, View } from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';

import { AppText } from './AppText';

export interface AppTextInputProps extends TextInputProps {
  label?: string;
  errorMessage?: string;
  helperText?: string;
}

export function AppTextInput({
  label,
  errorMessage,
  helperText,
  style,
  ...rest
}: AppTextInputProps) {
  const { theme } = useAppTheme();
  const { textAlign } = useDirection();

  const hasError = Boolean(errorMessage);

  return (
    <View style={styles.container}>
      {label ? (
        <AppText variant="label" color="textSecondary" style={{ marginBottom: theme.spacing.xs }}>
          {label}
        </AppText>
      ) : null}

      <TextInput
        placeholderTextColor={theme.colors.textMuted}
        style={[
          styles.input,
          {
            minHeight: theme.dimensions.inputHeight,
            backgroundColor: theme.colors.surfaceElevated,
            borderColor: hasError ? theme.colors.error : theme.colors.border,
            borderRadius: theme.radius.md,
            color: theme.colors.textPrimary,
            paddingHorizontal: theme.spacing.md,
            textAlign,
          },
          style,
        ]}
        {...rest}
      />

      {errorMessage ? (
        <AppText variant="caption" color="error" style={{ marginTop: theme.spacing.xs }}>
          {errorMessage}
        </AppText>
      ) : helperText ? (
        <AppText variant="caption" color="textMuted" style={{ marginTop: theme.spacing.xs }}>
          {helperText}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  input: {
    borderWidth: 1,
    fontSize: 15,
  },
});
