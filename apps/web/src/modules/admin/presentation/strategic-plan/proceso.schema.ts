import type { ProcLabels } from "./proceso.labels";
import type { ProcesoData, DuoRow } from "./proceso.types";
import type { SemRow } from "./plan.types";

type KeysOfType<T, V> = { [K in keyof T]: [T[K]] extends [V] ? K : never }[keyof T];
export type StrKey = KeysOfType<ProcesoData, string>;
export type ListKey = KeysOfType<ProcesoData, string[]>;
export type DuoKey = KeysOfType<ProcesoData, DuoRow[]>;
export type SemKey = KeysOfType<ProcesoData, SemRow[]>;
type Lab = keyof ProcLabels;

export type Field =
  | { kind: "text"; key: StrKey; label: Lab; hint?: Lab; lines?: number }
  | { kind: "list"; key: ListKey; label: Lab; hint?: Lab }
  | { kind: "duo"; key: DuoKey; label: Lab; hint?: Lab; bLabel: Lab }
  | { kind: "sem"; key: SemKey; label: Lab; hint?: Lab };

export type Section = { title: Lab; fields: Field[]; cols?: 1 | 2 };

// Esquema de la hoja PROCESO → lo consume el modal "Escribir". Sigue el orden del PDF de referencia.
export const PROCESO_SCHEMA: Section[] = [
  { title: "productivity", fields: [
    { kind: "list", key: "producirComprar", label: "producirComprar" },
    { kind: "list", key: "vender", label: "vender" },
    { kind: "list", key: "contabilidad", label: "contabilidad" },
  ] },
  { title: "accionesTrim", fields: [
    { kind: "duo", key: "rocas", label: "rocas", hint: "accionesTrimHint", bLabel: "quien" },
  ] },
  { title: "lemaTitle", fields: [
    { kind: "text", key: "fechaLimite", label: "fechaLimite", lines: 1 },
    { kind: "text", key: "objetivoMedible", label: "objetivoMedible", lines: 2 },
    { kind: "text", key: "lema", label: "lema", hint: "lemaHint", lines: 3 },
    { kind: "text", key: "disenoMarcador", label: "disenoMarcador", hint: "disenoHint", lines: 3 },
  ] },
  { title: "rendicion", cols: 1, fields: [
    { kind: "duo", key: "indicadores", label: "indicadores", bLabel: "meta" },
    { kind: "duo", key: "prioridadesTrim", label: "prioridadesTrim", bLabel: "plazo" },
  ] },
  { title: "critico", fields: [
    { kind: "sem", key: "critico1", label: "critico", hint: "semaforoHint" },
    { kind: "sem", key: "critico2", label: "critico", hint: "semaforoHint" },
    { kind: "sem", key: "critico3", label: "critico", hint: "semaforoHint" },
    { kind: "sem", key: "critico4", label: "critico", hint: "semaforoHint" },
  ] },
  { title: "celebRecomp", fields: [
    { kind: "text", key: "celebracion", label: "celebracion", lines: 3 },
    { kind: "text", key: "recompensa", label: "recompensa", lines: 3 },
  ] },
  { title: "tendencias", fields: [
    { kind: "list", key: "tendencias", label: "tendencias" },
  ] },
  { title: "cuellos", fields: [
    { kind: "list", key: "cuellos", label: "cuellos", hint: "cuellosHint" },
  ] },
];
