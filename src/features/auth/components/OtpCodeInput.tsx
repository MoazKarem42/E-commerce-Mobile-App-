import React, { type ComponentRef, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, TextInput, View } from 'react-native';

import { ValidationMessage } from '@/components/forms/ValidationMessage';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/hooks/useAppTheme';
import { resolveTextStyle } from '@/theme';

export interface OtpCodeInputProps {
  value: string;
  onChange: (code: string) => void;
  length?: number;
  label?: string;
  error?: string;
  disabled?: boolean;
  autoFocus?: boolean;
  onComplete?: (code: string) => void;
}

const DIGIT_BOX_HEIGHT = 56;

export function OtpCodeInput({
  value,
  onChange,
  length = 6,
  label,
  error,
  disabled = false,
  autoFocus = false,
  onComplete,
}: OtpCodeInputProps) {
  const { theme } = useAppTheme();
  const { t } = useTranslation();
  const inputRefs = useRef<(ComponentRef<typeof TextInput> | null)[]>([]);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  const cleanValue = value.replace(/\D/g, '').slice(0, length);
  const digits = Array.from({ length }, (_, index) => cleanValue[index] ?? '');
  const hasError = Boolean(error);
  const digitStyle = resolveTextStyle('sectionTitle', 'en', { tabularNums: true });

  const commitCode = (nextRaw: string) => {
    const nextCode = nextRaw.replace(/\D/g, '').slice(0, length);
    onChange(nextCode);
    if (nextCode.length === length && nextCode !== cleanValue) {
      onComplete?.(nextCode);
    }
  };

  const handleChangeText = (index: number, rawText: string) => {
    const sanitized = rawText.replace(/\D/g, '');

    if (sanitized.length === 0) {
      if (digits[index]) {
        const nextDigits = [...digits];
        nextDigits.splice(index, 1);
        commitCode(nextDigits.join(''));
      }
      return;
    }

    if (sanitized.length > 1) {
      const startIndex = sanitized.length >= length ? 0 : Math.min(index, cleanValue.length);
      const nextDigits = [...digits];
      for (let i = 0; i < sanitized.length && startIndex + i < length; i += 1) {
        nextDigits[startIndex + i] = sanitized[i] ?? '';
      }
      const nextCode = nextDigits.join('').slice(0, length);
      commitCode(nextCode);

      if (nextCode.length >= length) {
        inputRefs.current[length - 1]?.blur();
      } else {
        const focusTarget = Math.min(startIndex + sanitized.length, length - 1);
        inputRefs.current[focusTarget]?.focus();
      }
      return;
    }

    const nextDigits = [...digits];
    const targetIndex = Math.min(index, cleanValue.length);
    nextDigits[targetIndex] = sanitized;
    const nextCode = nextDigits.join('').slice(0, length);
    commitCode(nextCode);

    if (targetIndex < length - 1) {
      inputRefs.current[targetIndex + 1]?.focus();
    } else if (nextCode.length === length) {
      inputRefs.current[targetIndex]?.blur();
    }
  };

  const handleKeyPress = (index: number, key: string) => {
    if (key !== 'Backspace' || digits[index] || index <= 0) {
      return;
    }

    const prevIndex = index - 1;
    const nextDigits = [...digits];
    nextDigits.splice(prevIndex, 1);
    commitCode(nextDigits.join(''));
    inputRefs.current[prevIndex]?.focus();
  };

  return (
    <View style={[styles.container, { gap: theme.spacing.sm }]}>
      {label ? (
        <AppText variant="label" color="textPrimary">
          {label}
        </AppText>
      ) : null}

      {/* Force LTR so digit 1 always stays leftmost regardless of app locale. */}
      <View style={[styles.row, { gap: theme.spacing.sm }]}>
        {digits.map((digit, index) => {
          const isFocused = focusedIndex === index && !disabled;
          const borderColor = hasError
            ? theme.colors.borderError
            : isFocused
              ? theme.colors.borderFocus
              : theme.colors.border;

          return (
            <TextInput
              key={index}
              ref={(node) => {
                inputRefs.current[index] = node;
              }}
              value={digit}
              onChangeText={(text) => handleChangeText(index, text)}
              onKeyPress={({ nativeEvent }) => handleKeyPress(index, nativeEvent.key)}
              onFocus={() => setFocusedIndex(index)}
              onBlur={() => setFocusedIndex((prev) => (prev === index ? null : prev))}
              keyboardType="number-pad"
              textContentType="oneTimeCode"
              autoComplete="one-time-code"
              selectTextOnFocus
              autoFocus={autoFocus && index === 0}
              editable={!disabled}
              accessibilityLabel={t('auth.a11y.otpDigit', { index: index + 1, total: length })}
              accessibilityState={{ disabled }}
              style={[
                styles.box,
                {
                  height: DIGIT_BOX_HEIGHT,
                  borderRadius: theme.radius.input,
                  borderWidth: theme.sizing.borderWidth,
                  borderColor,
                  backgroundColor: theme.colors.surfaceControl,
                  color: disabled ? theme.colors.textDisabled : theme.colors.textPrimary,
                  fontFamily: digitStyle.fontFamily,
                  fontSize: digitStyle.fontSize,
                  lineHeight: digitStyle.lineHeight,
                  fontVariant: digitStyle.fontVariant,
                  opacity: disabled ? 0.55 : 1,
                },
              ]}
            />
          );
        })}
      </View>

      {error ? <ValidationMessage message={error} tone="error" /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  row: {
    width: '100%',
    direction: 'ltr',
    flexDirection: 'row',
    alignItems: 'center',
  },
  box: {
    flex: 1,
    paddingVertical: 0,
    textAlign: 'center',
    textAlignVertical: 'center',
    writingDirection: 'ltr',
  },
});
