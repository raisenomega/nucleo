import type { FieldKind } from "@order-forms/domain/field-kind.types";

// Opción de un campo de plantilla (bilingüe, sin precio: el tenant pone los suyos).
export interface TemplateOption {
  es: string;
  en: string;
}

// Campo de una plantilla genérica (subset de EditorField; el expander rellena el resto).
export interface TemplateField {
  kind: FieldKind;
  key: string;
  es: string;
  en: string;
  required?: boolean;
  options?: TemplateOption[];
  cond?: { field: string; value: string };
}

// Plantilla de formulario genérica (datos sin marca, bilingüe) ofrecida al crear.
export interface FormTemplate {
  id: string;
  nameEs: string;
  nameEn: string;
  descEs: string;
  descEn: string;
  appliesToKind: "product" | "service" | null;
  fields: TemplateField[];
}
