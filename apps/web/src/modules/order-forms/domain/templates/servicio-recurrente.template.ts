import type { FormTemplate } from "@order-forms/domain/form-template.types";
import { SCHEDULE, NOTE } from "@order-forms/domain/templates/_blocks";
import { MONTHS, SIZES } from "@order-forms/domain/templates/_options";

// Servicio recurrente para negocio: datos del negocio + frecuencia + tamaño + cantidad + agenda.
export const SERVICIO_RECURRENTE: FormTemplate = {
  id: "tpl-servicio-recurrente",
  nameEs: "Servicio recurrente (negocio)",
  nameEn: "Recurring service (business)",
  descEs: "Servicio recurrente para negocios por frecuencia y tamaño.",
  descEn: "Recurring service for businesses by frequency and size.",
  appliesToKind: null,
  fields: [
    { kind: "text", key: "businessName", es: "Nombre del negocio", en: "Business name", required: true },
    { kind: "text", key: "contactName", es: "Nombre del encargado", en: "Contact name", required: true },
    { kind: "email", key: "email", es: "Correo electrónico", en: "Email", required: true },
    { kind: "tel", key: "phone", es: "Teléfono", en: "Phone", required: true },
    { kind: "text", key: "address", es: "Dirección completa del negocio", en: "Full business address", required: true },
    { kind: "text", key: "unit", es: "Suite / Piso / Local", en: "Suite / Floor / Unit" },
    { kind: "text", key: "city", es: "Ciudad", en: "City", required: true },
    { kind: "text", key: "state", es: "Estado", en: "State", required: true },
    { kind: "text", key: "zip", es: "Código Postal", en: "ZIP code", required: true },
    { kind: "select", key: "frequency", es: "¿Cada cuánto deseás el servicio?", en: "How often do you want the service?", required: true, options: MONTHS },
    { kind: "select", key: "size", es: "Tamaño", en: "Size", required: true, options: SIZES },
    { kind: "number", key: "quantity", es: "¿Cuántas unidades?", en: "How many units?", required: true },
    {
      kind: "disclaimer", key: "quoteNotice",
      es: "¿Necesitás algo fuera de estas opciones? Solicitá una cotización personalizada.",
      en: "Need something outside these options? Request a custom quote.",
    },
    ...SCHEDULE, NOTE,
  ],
};
