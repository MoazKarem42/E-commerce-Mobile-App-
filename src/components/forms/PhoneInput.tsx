import React, { type ComponentRef, forwardRef } from 'react';
import type { TextInput } from 'react-native';

import { AppInput, type AppInputProps } from './AppInput';

export type PhoneInputProps = Omit<AppInputProps, 'keyboardType' | 'forceLTR'>;

export const PhoneInput = forwardRef<ComponentRef<typeof TextInput>, PhoneInputProps>(
  function PhoneInput(
    { textContentType = 'telephoneNumber', autoComplete = 'tel', autoCorrect = false, ...rest },
    ref,
  ) {
    return (
      <AppInput
        ref={ref}
        keyboardType="phone-pad"
        textContentType={textContentType}
        autoComplete={autoComplete}
        autoCorrect={autoCorrect}
        forceLTR
        {...rest}
      />
    );
  },
);
