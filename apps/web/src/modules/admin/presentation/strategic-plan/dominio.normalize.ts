import { ROLES, type DominioData, type Rol, type Variable } from "./dominio.types";

const rol = (v: unknown): Rol => (ROLES.includes(v as Rol) ? (v as Rol) : "sin");

// Tolera registros viejos/ausentes: roles desconocidos → "sin"; textos ausentes → "".
export function normalizeDominio(raw: unknown): DominioData {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const s = (k: keyof DominioData): string => String(o[k] ?? "");
  const r = (k: Variable): Rol => rol(o[k]);
  return {
    precio: r("precio"), calidad: r("calidad"), servicio: r("servicio"),
    mejorEn: s("mejorEn"), buenoEn: s("buenoEn"), sacrificas: s("sacrificas"), defineNegocio: s("defineNegocio"),
    aprendi: s("aprendi"), enfoque: s("enfoque"),
  };
}
