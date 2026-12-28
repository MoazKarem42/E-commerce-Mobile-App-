import React from 'react';
import { type Control, Controller, type FieldPath, type FieldValues } from 'react-hook-form';

import { AppInput, type AppInputProps } from './AppInput';

export interface ControlledTextInputProps<TFieldValues extends FieldValues> extends Omit<
  AppInputProps,
  'value' | 'onChangeText' | 'onBlur' | 'error' | 'errorMessage'
> {
  control: Control<TFieldValues>;
  name: FieldPath<TFieldValues>;
}

export function ControlledTextInput<TFieldValues extends FieldValues>({
  control,
  name,
  ...inputProps
}: ControlledTextInputProps<TFieldValues>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
        <AppInput
          value={typeof value === 'string' ? value : ''}
          onChangeText={onChange}
          onBlur={onBlur}
          error={error?.message}
          {...inputProps}
        />
      )}
    />
  );
}
