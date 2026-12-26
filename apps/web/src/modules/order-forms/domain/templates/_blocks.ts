import type { TemplateField } from "@order-forms/domain/form-template.types";
import { YESNO, DAYS, SHIFTS } from "@order-forms/domain/templates/_options";

// Datos de contacto: nombre + apellido + email + teléfono.
export const CONTACT: TemplateField[] = [
  { kind: "text", key: "firstName", es: "Nombre", en: "First name", required: true },
  { kind: "text", key: "lastName", es: "Apellido", en: "Last name", required: true },
  { kind: "email", key: "email", es: "Correo electrónico", en: "Email", required: true },
  { kind: "tel", key: "phone", es: "Teléfono", en: "Phone", required: true },
];

// Dirección completa (dirección + unidad + ciudad + estado + código postal).
export const ADDRESS: TemplateField[] = [
  { kind: "text", key: "address", es: "Dirección completa", en: "Full address", required: true },
  { kind: "text", key: "unit", es: "Unidad, apartamento, suite, etc.", en: "Unit, apt, suite, etc." },
  { kind: "text", key: "city", es: "Ciudad", en: "City", required: true },
  { kind: "text", key: "state", es: "Estado", en: "State", required: true },
  { kind: "text", key: "zip", es: "Código Postal", en: "ZIP code", required: true },
];

// Acceso controlado (radio Sí/No + instrucciones condicionales).
export const GATED: TemplateField[] = [
  { kind: "radio", key: "gatedAccess", es: "¿La propiedad tiene acceso controlado?", en: "Does the property have gated access?", required: true, options: YESNO },
  { kind: "textarea", key: "gatedInstructions", es: "¿Qué indicar al llegar al acceso?", en: "What to say at the entrance?", cond: { field: "gatedAccess", value: "yes" } },
];

// Día y turno preferidos del servicio.
export const SCHEDULE: TemplateField[] = [
  { kind: "select", key: "preferredDay", es: "Día preferido", en: "Preferred day", required: true, options: DAYS },
  { kind: "select", key: "preferredTime", es: "Turno preferido", en: "Preferred time", required: true, options: SHIFTS },
];

export const NOTE: TemplateField = { kind: "textarea", key: "note", es: "Notas adicionales", en: "Additional notes" };
