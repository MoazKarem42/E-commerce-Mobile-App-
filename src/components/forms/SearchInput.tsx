import { Search, X } from 'lucide-react-native';
import React, { type ComponentRef, forwardRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  Pressable,
  type StyleProp,
  StyleSheet,
  TextInput,
  type TextInputProps,
  View,
  type ViewStyle,
} from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';
import { useDirection } from '@/hooks/useDirection';
import { resolveTextStyle } from '@/theme';

export interface SearchInputProps extends TextInputProps {
  onClear?: () => void;
  loading?: boolean;
  clearAccessibilityLabel?: string;
  containerStyle?: StyleProp<ViewStyle>;
}

export const SearchInput = forwardRef<ComponentRef<typeof TextInput>, SearchInputProps>(
  function SearchInput(
    {
      value = '',
      onChangeText,
      onClear,
      loading = false,
      clearAccessibilityLabel,
      placeholder,
      returnKeyType = 'search',
      onFocus,
      onBlur,
      editable = true,
      style,
      containerStyle,
      ...rest
    },
    ref,
  ) {
    const { theme } = useAppTheme();
    const { language, rowDirection, textAlign, writingDirection } = useDirection();
    const { t } = useTranslation();
    const [isFocused, setIsFocused] = useState(false);

    const resolvedPlaceholder = placeholder ?? t('components.searchPlaceholder');
    const resolvedClearLabel = clearAccessibilityLabel ?? t('components.clearSearch');

    const inputTextStyle = resolveTextStyle('body', language);
    const showClear = value.length > 0 && editable && !loading;

    const handleClear = () => {
      onChangeText?.('');
      onClear?.();
    };

    return (
      <View
        style={[
          styles.container,
          {
            minHeight: theme.sizing.inputHeight.search,
            flexDirection: rowDirection,
            backgroundColor: theme.colors.surfaceControl,
            borderColor: isFocused ? theme.colors.borderFocus : theme.colors.border,
            borderWidth: theme.sizing.borderWidth,
            borderRadius: theme.radius.input,
            paddingHorizontal: theme.spacing.md,
            gap: theme.spacing.sm,
            opacity: editable ? 1 : 0.55,
          },
          containerStyle,
        ]}
      >
        <Search
          size={theme.sizing.iconSize.md}
          color={isFocused ? theme.colors.textPrimary : theme.colors.textMuted}
          strokeWidth={1.75}
        />

        <TextInput
          ref={ref}
          value={value}
          onChangeText={onChangeText}
          editable={editable}
          placeholder={resolvedPlaceholder}
          placeholderTextColor={theme.colors.textMuted}
          returnKeyType={returnKeyType}
          autoCorrect={false}
          onFocus={(event) => {
            setIsFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setIsFocused(false);
            onBlur?.(event);
          }}
          accessibilityRole="search"
          style={[
            styles.input,
            {
              color: theme.colors.textPrimary,
              fontFamily: inputTextStyle.fontFamily,
              fontSize: inputTextStyle.fontSize,
              letterSpacing: inputTextStyle.letterSpacing,
              paddingVertical: theme.spacing.sm,
              textAlign,
              writingDirection,
            },
            style,
          ]}
          {...rest}
        />

        {loading ? (
          <ActivityIndicator size="small" color={theme.colors.textMuted} />
        ) : showClear ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={resolvedClearLabel}
            hitSlop={theme.sizing.hitSlop.md}
            onPress={handleClear}
            style={styles.clearButton}
          >
            <X size={theme.sizing.iconSize.sm} color={theme.colors.textMuted} strokeWidth={2} />
          </Pressable>
        ) : null}
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    minHeight: 40,
  },
  clearButton: {
    minWidth: 28,
    minHeight: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
