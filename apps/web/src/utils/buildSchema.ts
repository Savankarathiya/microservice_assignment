import { z } from 'zod';
import type { FormConfig, FormField } from '@/types/form.types';

function buildFieldSchema(field: FormField): z.ZodTypeAny {
  const v = field.validation ?? {};
  const isRequired = v.required?.value === true;

  if (isRequired) {
    let schema: z.ZodString = z.string().min(1, v.required!.message);
    if (v.minLength) {
      schema = schema.min(v.minLength.value, v.minLength.message);
    }
    if (v.maxLength) {
      schema = schema.max(v.maxLength.value, v.maxLength.message);
    }
    return schema;
  }

  // Optional field: allow empty string; if non-empty, apply length constraints
  let schema: z.ZodString = z.string();
  if (v.maxLength) {
    schema = schema.max(v.maxLength.value, v.maxLength.message);
  }
  if (v.minLength) {
    return z.union([z.literal(''), schema.min(v.minLength.value, v.minLength.message)]);
  }
  return schema;
}

export function buildZodSchema(config: FormConfig) {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const field of config.fields) {
    shape[field.name] = buildFieldSchema(field);
  }
  return z.object(shape);
}
