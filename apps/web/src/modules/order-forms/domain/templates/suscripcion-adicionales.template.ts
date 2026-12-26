import type { FormTemplate } from "@order-forms/domain/form-template.types";
import { CONTACT, ADDRESS, GATED, SCHEDULE, NOTE } from "@order-forms/domain/templates/_blocks";
import { MONTHS, EXTRA_UNITS } from "@order-forms/domain/templates/_options";

// Suscripción con adicionales: contacto + dirección + acceso + frecuencia + adicionales + aviso + premium.
export const SUSCRIPCION_ADICIONALES: FormTemplate = {
  id: "tpl-suscripcion-adicionales",
  nameEs: "Suscripción con adicionales",
  nameEn: "Subscription with add-ons",
  descEs: "Servicio recurrente con complementos opcionales que el cliente añade.",
  descEn: "Recurring service with optional add-ons the customer selects.",
  appliesToKind: "service",
  fields: [
    ...CONTACT, ...ADDRESS, ...GATED,
    { kind: "select", key: "frequency", es: "¿Cada cuánto deseás el servicio?", en: "How often do you want the service?", required: true, options: MONTHS },
    { kind: "select", key: "extraUnits", es: "¿Cuántas unidades adicionales?", en: "How many additional units?", options: EXTRA_UNITS },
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
