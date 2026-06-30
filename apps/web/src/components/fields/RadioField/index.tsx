'use client';

import { Controller, type Control, type FieldError } from 'react-hook-form';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormHelperText from '@mui/material/FormHelperText';
import FormLabel from '@mui/material/FormLabel';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import type { FormField, FormValues } from '@/types/form.types';

interface RadioFieldProps {
  field: FormField;
  control: Control<FormValues>;
  error?: FieldError;
}

export default function RadioField({ field, control, error }: RadioFieldProps) {
  const isRequired = field.validation?.required?.value ?? false;

  return (
    <Controller
      name={field.name}
      control={control}
      render={({ field: rhfField }) => (
        <FormControl error={!!error} fullWidth>
          <FormLabel required={isRequired} sx={{ mb: 1 }}>
            {field.label}
          </FormLabel>
          <RadioGroup {...rhfField} row>
            {(field.options ?? []).map((option) => (
              <FormControlLabel
                key={option.value}
                value={option.value}
                control={<Radio />}
                label={option.label}
              />
            ))}
          </RadioGroup>
          <FormHelperText>{error?.message ?? ' '}</FormHelperText>
        </FormControl>
      )}
    />
  );
}
