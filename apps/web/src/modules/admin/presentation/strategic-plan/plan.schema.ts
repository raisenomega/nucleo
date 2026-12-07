import type { PlanLabels } from "./plan.labels";
import type { EquipoData, SemRow } from "./plan.types";

type KeysOfType<T, V> = { [K in keyof T]: [T[K]] extends [V] ? K : never }[keyof T];
export type StrKey = KeysOfType<EquipoData, string>;
export type ListKey = KeysOfType<EquipoData, string[]>;
export type SemKey = KeysOfType<EquipoData, SemRow[]>;
type Lab = keyof PlanLabels;

export type Field =
  | { kind: "text"; key: StrKey; label: Lab; hint?: Lab; lines?: number }
  | { kind: "list"; key: ListKey; label: Lab; hint?: Lab }
  | { kind: "sem"; key: SemKey; label: Lab; hint?: Lab };

export type Section = { title: Lab; fields: Field[] };

// Esquema de la hoja EQUIPO → lo consume el modal "Escribir". El orden sigue el PDF de referencia.
export const EQUIPO_SCHEMA: Section[] = [
  { title: "reputation", fields: [
    { kind: "list", key: "empleados", label: "empleados" },
    { kind: "list", key: "clientes", label: "clientes" },
    { kind: "list", key: "accionistas", label: "accionistas" },
  ] },
  { title: "valores", fields: [
    { kind: "text", key: "valores", label: "valores", hint: "valoresHint", lines: 3 },
    { kind: "text", key: "proposito", label: "proposito", hint: "propositoHint", lines: 3 },
    { kind: "text", key: "objetivos", label: "objetivos", hint: "objetivosHint", lines: 3 },
    { kind: "text", key: "metas", label: "metas", hint: "metasHint", lines: 3 },
    { kind: "text", key: "territorio", label: "territorio", lines: 2 },
  ] },
  { title: "acciones", fields: [
    { kind: "list", key: "acciones", label: "acciones", hint: "accionesHint" },
    { kind: "list", key: "impulsos", label: "impulsos" },
    { kind: "list", key: "iniciativas", label: "iniciativas" },
  ] },
  { title: "promesas", fields: [
    { kind: "text", key: "utilidadPorX", label: "utilidadPorX", lines: 2 },
    { kind: "text", key: "bhag", label: "bhag", hint: "bhagHint", lines: 2 },
    { kind: "text", key: "promesaIndicador", label: "promesaIndicador", lines: 2 },
    { kind: "text", key: "promesas", label: "promesas", lines: 2 },
    { kind: "sem", key: "criticoEquipo", label: "criticoEquipo", hint: "semaforoHint" },
    { kind: "sem", key: "criticoProcesos", label: "criticoProcesos", hint: "semaforoHint" },
  ] },
  { title: "fortalezas", fields: [
    { kind: "list", key: "fortalezas", label: "fortalezas" },
    { kind: "list", key: "debilidades", label: "debilidades" },
  ] },
];
