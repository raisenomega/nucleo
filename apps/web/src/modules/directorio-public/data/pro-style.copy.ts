// R5b · Copy ES/EN del editor de estilo de cotización del pro (separado para no inflar pro-portal.copy, ya en su tope).
export const STYLE_COPY = {
  es: { edit: "Editar estilo", title: "Estilo de la cotización", primary: "Color primario", accent: "Color de acento",
    logoPick: "Subir logo", logoReplace: "Cambiar logo", uploading: "Subiendo…", tooLarge: "Máx 3 MB",
    preview: "Vista previa", save: "Guardar estilo", saved: "Estilo guardado", close: "Cerrar", bizName: "Tu negocio" },
  en: { edit: "Edit style", title: "Quote style", primary: "Primary color", accent: "Accent color",
    logoPick: "Upload logo", logoReplace: "Replace logo", uploading: "Uploading…", tooLarge: "Max 3 MB",
    preview: "Preview", save: "Save style", saved: "Style saved", close: "Close", bizName: "Your business" },
} as const;
