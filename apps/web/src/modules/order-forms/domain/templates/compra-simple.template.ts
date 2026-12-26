import type { FormTemplate } from "@order-forms/domain/form-template.types";

// Producto one-time: contacto básico + dirección + notas.
export const COMPRA_SIMPLE: FormTemplate = {
  id: "tpl-compra-simple",
  nameEs: "Compra simple",
  nameEn: "Simple purchase",
  descEs: "Pedido one-time de un producto o servicio.",
  descEn: "One-time order for a product or service.",
  appliesToKind: "product",
  fields: [
    { kind: "text", key: "name", es: "Nombre completo", en: "Full name", required: true },
    { kind: "tel", key: "phone", es: "Teléfono", en: "Phone", required: true },
    { kind: "email", key: "email", es: "Correo electrónico", en: "Email", required: true },
    { kind: "text", key: "address", es: "Dirección", en: "Address", required: true },
    { kind: "textarea", key: "note", es: "Notas adicionales", en: "Additional notes" },
  ],
};
