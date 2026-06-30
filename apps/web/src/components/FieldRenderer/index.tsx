'use client';

import type { Control, FieldError } from 'react-hook-form';
import type { FormField, FormValues } from '@/types/form.types';
import TextField from '@/components/fields/TextField';
import SelectField from '@/components/fields/SelectField';
import RadioField from '@/components/fields/RadioField';

interface FieldRendererProps {
  field: FormField;
  control: Control<FormValues>;
  error?: FieldError;
}

export default function FieldRenderer({ field, control, error }: FieldRendererProps) {
  switch (field.fieldType) {
    case 'TEXT':
      return <TextField field={field} control={control} error={error} />;
    case 'LIST':
      return <SelectField field={field} control={control} error={error} />;
    case 'RADIO':
      return <RadioField field={field} control={control} error={error} />;
    default:
      return null;
  }
}
