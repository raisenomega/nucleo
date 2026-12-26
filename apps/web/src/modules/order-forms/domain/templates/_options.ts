import type { TemplateOption } from "@order-forms/domain/form-template.types";

export const YESNO: TemplateOption[] = [{ es: "Sí", en: "Yes" }, { es: "No", en: "No" }];

export const MONTHS: TemplateOption[] = [
  { es: "Cada 1 mes", en: "Every 1 month" }, { es: "Cada 2 meses", en: "Every 2 months" }, { es: "Cada 3 meses", en: "Every 3 months" },
];

export const DAYS: TemplateOption[] = [
  { es: "Lunes", en: "Monday" }, { es: "Martes", en: "Tuesday" }, { es: "Miércoles", en: "Wednesday" }, { es: "Jueves", en: "Thursday" },
  { es: "Viernes", en: "Friday" }, { es: "Sábado", en: "Saturday" }, { es: "Domingo", en: "Sunday" },
];

export const SHIFTS: TemplateOption[] = [
  { es: "Mañana", en: "Morning" }, { es: "Tarde", en: "Afternoon" }, { es: "Noche", en: "Evening" },
];

export const SIZES: TemplateOption[] = [
  { es: "Pequeño", en: "Small" }, { es: "Mediano", en: "Medium" }, { es: "Grande", en: "Large" }, { es: "Extra grande", en: "Extra large" },
];

export const QTY_1_4: TemplateOption[] = [
  { es: "1 unidad", en: "1 unit" }, { es: "2 unidades", en: "2 units" }, { es: "3 unidades", en: "3 units" }, { es: "4 unidades", en: "4 units" },
];

export const EXTRA_UNITS: TemplateOption[] = [
  { es: "Sin adicionales", en: "None" }, { es: "+1 unidad", en: "+1 unit" }, { es: "+2 unidades", en: "+2 units" }, { es: "+3 unidades", en: "+3 units" },
  { es: "+4 unidades", en: "+4 units" }, { es: "+5 unidades", en: "+5 units" }, { es: "+6 unidades", en: "+6 units" },
];

export const EXTRA_SERVICE: TemplateOption[] = [
  { es: "Sin extras", en: "None" }, { es: "+1 servicio", en: "+1 service" }, { es: "+2 servicios", en: "+2 services" },
  { es: "+3 servicios", en: "+3 services" }, { es: "+4 servicios", en: "+4 services" },
];
