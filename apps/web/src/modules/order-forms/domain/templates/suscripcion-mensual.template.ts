import type { FormTemplate } from "@order-forms/domain/form-template.types";
import { CONTACT, ADDRESS, GATED, SCHEDULE, NOTE } from "@order-forms/domain/templates/_blocks";
import { MONTHS, EXTRA_UNITS, EXTRA_SERVICE } from "@order-forms/domain/templates/_options";

// Suscripción mensual: contacto + dirección + acceso + frecuencia + adicionales + premium + agenda.
export const SUSCRIPCION_MENSUAL: FormTemplate = {
  id: "tpl-suscripcion-mensual",
  nameEs: "Suscripción mensual",
  nameEn: "Monthly subscription",
  descEs: "Servicio recurrente con frecuencia y servicios adicionales opcionales.",
  descEn: "Recurring service with frequency and optional add-on services.",
  appliesToKind: "service",
  fields: [
    ...CONTACT, ...ADDRESS, ...GATED,
    { kind: "select", key: "frequency", es: "¿Cada cuánto deseás el servicio?", en: "How often do you want the service?", required: true, options: MONTHS },
    { kind: "select", key: "extraUnits", es: "¿Cuántas unidades adicionales?", en: "How many additional units?", options: EXTRA_UNITS },
    { kind: "select", key: "extraService", es: "¿Deseás añadir un servicio extra?", en: "Add an extra service?", options: EXTRA_SERVICE },
    { kind: "number", key: "extraQty", es: "Cantidad extra (opcional)", en: "Extra quantity (optional)" },
    { kind: "checkbox", key: "premium", es: "Añadir servicio premium", en: "Add premium service" },
    ...SCHEDULE, NOTE,
  ],
};
