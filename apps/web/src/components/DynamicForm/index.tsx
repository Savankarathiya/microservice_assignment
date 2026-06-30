'use client';

import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { FieldError } from 'react-hook-form';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import Stack from '@mui/material/Stack';
import type { FormConfig, FormValues } from '@/types/form.types';
import { buildZodSchema } from '@/utils/buildSchema';
import FieldRenderer from '@/components/FieldRenderer';

interface DynamicFormProps {
  config: FormConfig;
}

export default function DynamicForm({ config }: DynamicFormProps) {
  const [submitted, setSubmitted] = useState(false);

  const schema = useMemo(() => buildZodSchema(config), [config]);

  const defaultValues = useMemo<FormValues>(
    () => Object.fromEntries(config.fields.map((f) => [f.name, f.defaultValue ?? ''])),
    [config.fields],
  );

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues,
  });

  const onSubmit = (data: FormValues) => {
    localStorage.setItem(config.storageKey ?? 'formData', JSON.stringify(data));
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <Stack spacing={2} alignItems="center" py={4}>
        <CheckCircleOutlineIcon color="success" sx={{ fontSize: 64 }} />
        <Alert severity="success" sx={{ width: '100%' }}>
          {config.successMessage ?? 'Submitted successfully!'}
        </Alert>
      </Stack>
    );
  }

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <Stack spacing={2}>
        {config.fields.map((field) => (
          <FieldRenderer
            key={field.id}
            field={field}
            control={control}
            error={errors[field.name] as FieldError | undefined}
          />
        ))}
        <Button
          type="submit"
          variant="contained"
          size="large"
          fullWidth
          disabled={isSubmitting}
          sx={{ mt: 2 }}
        >
          {config.submitLabel ?? 'Submit'}
        </Button>
      </Stack>
    </Box>
  );
}
