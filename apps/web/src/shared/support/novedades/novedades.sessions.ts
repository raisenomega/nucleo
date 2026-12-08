import type { TranslationKey } from "@shared/i18n";

// Registro de "sesiones" de Novedades: cada feature futura (Widget Hub, etc.) se agrega aquí como una
// sesión y aparece en el sidebar bajo Sophia. NOV-0 nace VACÍO — solo Sophia fija arriba.
export type NovedadSession = { key: string; labelKey: TranslationKey };

export const NOVEDAD_SESSIONS: readonly NovedadSession[] = [];
