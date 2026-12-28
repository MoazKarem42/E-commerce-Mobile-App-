import { Eye, EyeOff } from 'lucide-react-native';
import React, { type ComponentRef, forwardRef, useState } from 'react';
import { Pressable, StyleSheet, type TextInput } from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';

import { AppInput, type AppInputProps } from './AppInput';

export interface PasswordInputProps extends Omit<AppInputProps, 'secureTextEntry' | 'endIcon'> {
  showPasswordLabel?: string;
  hidePasswordLabel?: string;
}

export const PasswordInput = forwardRef<ComponentRef<typeof TextInput>, PasswordInputProps>(
  function PasswordInput(
    {
      showPasswordLabel = 'Show password',
      hidePasswordLabel = 'Hide password',
      disabled = false,
      autoCapitalize = 'none',
      autoCorrect = false,
      ...rest
    },
    ref,
  ) {
    const { theme } = useAppTheme();
    const [visible, setVisible] = useState(false);

    const ToggleIcon = visible ? EyeOff : Eye;

    return (
      <AppInput
        ref={ref}
        disabled={disabled}
        secureTextEntry={!visible}
        autoCapitalize={autoCapitalize}
        autoCorrect={autoCorrect}
        endIcon={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={visible ? hidePasswordLabel : showPasswordLabel}
            disabled={disabled}
            hitSlop={theme.sizing.hitSlop.md}
            onPress={() => setVisible((prev) => !prev)}
            style={styles.toggle}
          >
            <ToggleIcon
              size={theme.sizing.iconSize.md}
              color={theme.colors.textMuted}
              strokeWidth={1.75}
            />
          </Pressable>
        }
        {...rest}
      />
    );
  },
);

const styles = StyleSheet.create({
  toggle: {
    minWidth: 28,
    minHeight: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
