import type { TranslationKey } from "@shared/i18n";

// "Portadas en vivo": las tarjetas del bento (derecha) de Novedades. Cada feature futura del Widget Hub
// se agrega aquí y aparece como una portada; al hacer clic se renderiza en el centro. NOV-0 nace VACÍO.
export type NovedadPortada = { key: string; labelKey: TranslationKey };

export const NOVEDAD_PORTADAS: readonly NovedadPortada[] = [
  { key: "clima", labelKey: "nvClima" },
];
