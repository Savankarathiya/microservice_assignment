export type FieldType = 'TEXT' | 'LIST' | 'RADIO';

export interface FieldOption {
  label: string;
  value: string;
}

export interface FieldValidationRule<T> {
  value: T;
  message: string;
}

export interface FieldValidation {
  required?: FieldValidationRule<boolean>;
  minLength?: FieldValidationRule<number>;
  maxLength?: FieldValidationRule<number>;
}

export interface FormField {
  id: string;
  name: string;
  fieldType: FieldType;
  label: string;
  placeholder?: string;
  defaultValue?: string;
  inputType?: string;
  validation?: FieldValidation;
  options?: FieldOption[];
}

export interface FormConfig {
  formTitle: string;
  formDescription?: string;
  storageKey?: string;
  submitLabel?: string;
  successMessage?: string;
  fields: FormField[];
}

export type FormValues = Record<string, string>;
