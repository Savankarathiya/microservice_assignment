'use client';

import { Controller, type Control, type FieldError } from 'react-hook-form';
import MuiTextField from '@mui/material/TextField';
import type { FormField, FormValues } from '@/types/form.types';

interface TextFieldProps {
  field: FormField;
  control: Control<FormValues>;
  error?: FieldError;
}

export default function TextField({ field, control, error }: TextFieldProps) {
  const isRequired = field.validation?.required?.value ?? false;

  return (
    <Controller
      name={field.name}
      control={control}
      render={({ field: rhfField }) => (
        <MuiTextField
          {...rhfField}
          id={field.id}
          type={field.inputType ?? 'text'}
          label={field.label}
          placeholder={field.placeholder}
          required={isRequired}
          error={!!error}
          helperText={error?.message ?? ' '}
          fullWidth
        />
      )}
    />
  );
}
