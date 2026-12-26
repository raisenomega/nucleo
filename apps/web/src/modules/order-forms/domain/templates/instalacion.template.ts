import type { FormTemplate } from "@order-forms/domain/form-template.types";
import { CONTACT, ADDRESS, GATED, NOTE } from "@order-forms/domain/templates/_blocks";
import { QTY_1_4 } from "@order-forms/domain/templates/_options";

// Instalación por cantidad: contacto + dirección + acceso + cantidad + aviso.
export const INSTALACION: FormTemplate = {
  id: "tpl-instalacion",
  nameEs: "Instalación por cantidad",
  nameEn: "Installation by quantity",
  descEs: "Instalación según la cantidad de unidades a instalar.",
  descEn: "Installation based on the number of units to install.",
  appliesToKind: "service",
  fields: [
    ...CONTACT, ...ADDRESS, ...GATED,
    { kind: "select", key: "installQty", es: "Cantidad a instalar", en: "Quantity to install", required: true, options: QTY_1_4 },
    {
      kind: "disclaimer", key: "installNotice",
      es: "Incluye instalación profesional y garantía. Reemplazá este texto con lo que incluye tu servicio.",
      en: "Includes professional installation and warranty. Replace this text with what your service includes.",
    },
    NOTE,
  ],
};
