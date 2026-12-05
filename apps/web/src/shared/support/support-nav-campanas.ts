import type { NavSub } from "@shared/support/support-nav-types";

// CAMPAÑAS (/campanas, gate settings). Landing pages efímeras por campaña. Flujo paso a paso: crear → metadata
// (nombre/slug/SEO/email) → guardar → armar contenido con bloques (14 tipos) → editar/ordenar/ocultar bloque →
// vista previa → publicar. Más: rendimiento (visitas/leads/conversión), atribución UTM, duplicar/archivar/borrar.
const S = "settings", C = "landingCampaigns", TO = "/campanas";
export const CAMPANAS_SUBS: NavSub[] = [
  { key: "campNew", to: TO, mod: S, parent: C, hint: "subCampNew" },
  { key: "campMeta", to: TO, mod: S, parent: C, hint: "subCampMeta" },
  { key: "campSaveMeta", to: TO, mod: S, parent: C, hint: "subCampSaveMeta" },
  { key: "campBlocks", to: TO, mod: S, parent: C, hint: "subCampBlocks" },
  { key: "campBlockTypes", to: TO, mod: S, parent: C, hint: "subCampBlockTypes" },
  { key: "campBlockEdit", to: TO, mod: S, parent: C, hint: "subCampBlockEdit" },
  { key: "campPreview", to: TO, mod: S, parent: C, hint: "subCampPreview" },
  { key: "campPublish", to: TO, mod: S, parent: C, hint: "subCampPublish" },
  { key: "campPerf", to: TO, mod: S, parent: C, hint: "subCampPerf" },
  { key: "campAttribution", to: TO, mod: S, parent: C, hint: "subCampAttribution" },
  { key: "campManage", to: TO, mod: S, parent: C, hint: "subCampManage" },
];

export const CAMPANAS_SYNONYMS: Partial<Record<string, string[]>> = {
  campNew: ["nueva campaña", "crear campaña", "landing de campaña", "pagina de campaña"],
  campMeta: ["datos de la campaña", "nombre y slug", "seo de la campaña", "email de confirmacion"],
  campSaveMeta: ["guardar metadata", "guardar campaña"],
  campBlocks: ["agregar bloques", "contenido de la campaña", "secciones de la campaña", "armar la pagina"],
  campBlockTypes: ["tipos de bloque", "hero texto formulario pricing", "que bloques hay", "video testimonios faq"],
  campBlockEdit: ["editar bloque", "ordenar bloques", "ocultar bloque", "mover bloque"],
  campPreview: ["vista previa de la campaña", "previsualizar campaña", "ver antes de publicar"],
  campPublish: ["publicar campaña", "despublicar campaña", "poner en vivo la campaña"],
  campPerf: ["rendimiento de la campaña", "visitas leads conversion", "metricas de campaña"],
  campAttribution: ["atribucion", "utm", "de donde vino el lead", "fuente del lead", "fbclid gclid"],
  campManage: ["duplicar campaña", "archivar campaña", "eliminar campaña"],
};
