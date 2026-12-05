import type { NavSub } from "@shared/support/support-nav-types";

// CONFIGURACIÓN · Mi Negocio (/settings, pestaña General, gate settings = solo CEO). Tarjeta MyBusinessCard:
// Identidad (rubro+base recomendada, entidad, datos fiscales, nuevo rubro) · Personas (organigrama legal) ·
// Contexto (wizard que TODOS los agentes IA leen para comparar con competidores LOCALES). Guía-por-texto.
const TO = "/settings", MOD = "settings", P = "myBusiness" as const;
export const CFG_NEGOCIO_SUBS: NavSub[] = [
  { key: "businessRubro", to: TO, mod: MOD, parent: P, hint: "subCfgRubro" },
  { key: "recommendedBasis", to: TO, mod: MOD, parent: P, hint: "subCfgBasisReco" },
  { key: "newRubro", to: TO, mod: MOD, parent: P, hint: "subCfgNewRubro" },
  { key: "bpEntity", to: TO, mod: MOD, parent: P, hint: "subCfgEntity" },
  { key: "cfgFiscalId", to: TO, mod: MOD, parent: P, hint: "subCfgFiscal" },
  { key: "biPeople", to: TO, mod: MOD, parent: P, hint: "subCfgPeople" },
  { key: "cfgAddPerson", to: TO, mod: MOD, parent: P, hint: "subCfgAddPerson" },
  { key: "cfgContext", to: TO, mod: MOD, parent: P, hint: "subCfgContext" },
  { key: "cfgContextIndustry", to: TO, mod: MOD, parent: P, hint: "subCfgContextIndustry" },
  { key: "cfgContextWhat", to: TO, mod: MOD, parent: P, hint: "subCfgContextWhat" },
  { key: "cfgContextSize", to: TO, mod: MOD, parent: P, hint: "subCfgContextSize" },
  { key: "cfgContextCompetitors", to: TO, mod: MOD, parent: P, hint: "subCfgCompetitors" },
  { key: "cfgContextGoals", to: TO, mod: MOD, parent: P, hint: "subCfgGoals" },
];

export const CFG_NEGOCIO_SYNONYMS: Partial<Record<string, string[]>> = {
  businessRubro: ["rubro", "actividad del negocio", "a que se dedica", "tipo de negocio", "giro"],
  recommendedBasis: ["base recomendada", "efectivo o devengado", "base contable sugerida", "cash o accrual"],
  newRubro: ["nuevo rubro", "crear rubro", "mi actividad no esta", "agregar actividad"],
  bpEntity: ["tipo de entidad", "llc corporacion dba", "forma juridica", "sociedad sin fines de lucro"],
  cfgFiscalId: ["ein", "numero patronal", "suri", "cuenta comerciante", "incorporacion", "direccion fiscal", "poliza de seguro", "datos fiscales"],
  biPeople: ["personas", "organigrama", "dueños socios junta", "representante legal", "quienes son los dueños"],
  cfgAddPerson: ["agregar persona", "nuevo dueño", "porcentaje de participacion", "ssn itin", "editar persona"],
  cfgContext: ["contexto del negocio", "contexto para los agentes", "que sepan los agentes", "abrir contexto"],
  cfgContextIndustry: ["industria", "region", "regiones", "municipio", "en que pais opero"],
  cfgContextWhat: ["que hace mi negocio", "para quien", "diferenciador", "propuesta de valor"],
  cfgContextSize: ["tamaño del negocio", "cuantos empleados", "años operando", "antiguedad"],
  cfgContextCompetitors: ["competidores locales", "mi competencia", "contra quien compito", "rivales"],
  cfgContextGoals: ["metas", "objetivos del negocio", "meta de ingresos", "rentabilidad liquidez crecimiento"],
};
