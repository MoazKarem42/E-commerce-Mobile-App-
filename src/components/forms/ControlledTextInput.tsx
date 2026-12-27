import React from 'react';
import { type Control, Controller, type FieldPath, type FieldValues } from 'react-hook-form';

import { AppTextInput, type AppTextInputProps } from '@/components/ui/AppTextInput';

export interface ControlledTextInputProps<TFieldValues extends FieldValues> extends Omit<
  AppTextInputProps,
  'value' | 'onChangeText' | 'onBlur' | 'errorMessage'
> {
  control: Control<TFieldValues>;
  name: FieldPath<TFieldValues>;
}

/**
 * Reusable React Hook Form + Zod field adapter.
 * Connects any typed schema field to our design-system AppTextInput.
 */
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
        <AppTextInput
          value={typeof value === 'string' ? value : ''}
          onChangeText={onChange}
          onBlur={onBlur}
          errorMessage={error?.message}
          {...inputProps}
        />
      )}
    />
  );
}
