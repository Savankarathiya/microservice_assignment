'use client';

import { Controller, type Control, type FieldError } from 'react-hook-form';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import type { FormField, FormValues } from '@/types/form.types';

interface SelectFieldProps {
  field: FormField;
  control: Control<FormValues>;
  error?: FieldError;
}

export default function SelectField({ field, control, error }: SelectFieldProps) {
  const labelId = `${field.id}-label`;
  const isRequired = field.validation?.required?.value ?? false;

  return (
    <Controller
      name={field.name}
      control={control}
      render={({ field: rhfField }) => (
        <FormControl fullWidth error={!!error}>
          <InputLabel id={labelId} required={isRequired}>
            {field.label}
          </InputLabel>
          <Select {...rhfField} labelId={labelId} label={field.label} id={field.id}>
            {(field.options ?? []).map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </Select>
          <FormHelperText>{error?.message ?? ' '}</FormHelperText>
        </FormControl>
      )}
    />
  );
}
