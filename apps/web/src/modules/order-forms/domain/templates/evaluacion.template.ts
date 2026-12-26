import type { FormTemplate } from "@order-forms/domain/form-template.types";

// Visita de evaluación: contacto + dirección + tipo de servicio + notas.
export const EVALUACION: FormTemplate = {
  id: "tpl-evaluacion",
  nameEs: "Visita de evaluación",
  nameEn: "Assessment visit",
  descEs: "Solicitud de visita de evaluación por tipo de servicio.",
  descEn: "Assessment visit request by service type.",
  appliesToKind: "service",
  fields: [
    { kind: "text", key: "name", es: "Nombre completo", en: "Full name", required: true },
    { kind: "tel", key: "phone", es: "Teléfono", en: "Phone", required: true },
    { kind: "email", key: "email", es: "Correo electrónico", en: "Email", required: true },
    { kind: "text", key: "address", es: "Dirección", en: "Address", required: true },
    {
      kind: "select", key: "serviceType", es: "Tipo de servicio", en: "Service type", required: true,
      options: [
        { es: "Residencial", en: "Residential" }, { es: "Comercial", en: "Commercial" },
        { es: "Industrial", en: "Industrial" }, { es: "Otro", en: "Other" },
      ],
    },
    { kind: "textarea", key: "note", es: "Notas adicionales", en: "Additional notes" },
  ],
};
