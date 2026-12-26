import type { FormTemplate } from "@order-forms/domain/form-template.types";
import { CONTACT, ADDRESS, GATED, SCHEDULE, NOTE } from "@order-forms/domain/templates/_blocks";
import { MONTHS, EXTRA_UNITS, EXTRA_SERVICE } from "@order-forms/domain/templates/_options";

// Suscripción (recurrente): contacto + dirección + acceso + frecuencia + adicionales + premium + agenda. Plantilla
// única de suscripción (absorbe la variante "con adicionales": conserva el selector de servicio extra y el aviso).
export const SUSCRIPCION_MENSUAL: FormTemplate = {
  id: "tpl-suscripcion",
  nameEs: "Suscripción",
  nameEn: "Subscription",
  descEs: "Servicio recurrente con frecuencia, unidades y servicios adicionales opcionales.",
  descEn: "Recurring service with frequency, units and optional add-on services.",
  appliesToKind: "service",
  fields: [
    ...CONTACT, ...ADDRESS, ...GATED,
    { kind: "select", key: "frequency", es: "¿Cada cuánto deseás el servicio?", en: "How often do you want the service?", required: true, options: MONTHS },
    { kind: "select", key: "extraUnits", es: "¿Cuántas unidades adicionales?", en: "How many additional units?", options: EXTRA_UNITS },
    { kind: "select", key: "extraService", es: "¿Deseás añadir un servicio extra?", en: "Add an extra service?", options: EXTRA_SERVICE },
    {
      kind: "disclaimer", key: "addonNotice",
      es: "Para servicios adicionales: si necesitás complementos, añadilos aquí. Si no, dejá en blanco.",
      en: "For add-on services: if you need extras, add them here. Otherwise leave blank.",
    },
    { kind: "number", key: "extraQty", es: "Cantidad extra (opcional)", en: "Extra quantity (optional)" },
    { kind: "checkbox", key: "premium", es: "Añadir servicio premium", en: "Add premium service" },
    ...SCHEDULE, NOTE,
  ],
};
