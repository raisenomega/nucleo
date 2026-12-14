// FF-11b.3c · Encabezado del 480.2 (identidad del contribuyente) desde el perfil de Mi Negocio. Honesto: lo
// que no está, "—" (lo completa el CPA); no inventa. El resto del encabezado (Liquidador/Control/Clave
// Industrial/NAICS/juramento/uso del CPA) es de Hacienda o del especialista → NO se llena aquí.
export interface BizProfile {
  legal_name?: string | null; ein?: string | null;
  fiscal_address?: string | null; fiscal_city?: string | null; fiscal_state?: string | null; fiscal_zip?: string | null;
  incorporation_number?: string | null; merchant_number?: string | null;
  business_type?: string | null; entity_type?: string | null; contact_phone?: string | null;
}
export interface CedulaHeader {
  contribuyente: string; ein: string; direccion: string; registro_estado: string; registro_comerciante: string;
  naturaleza: string; tipo_entidad: string; telefono: string; lugar_incorporacion: string; periodo: string;
}
const ENTITY: Record<string, string> = {
  corporation: "Corporación", llc: "Compañía de Responsabilidad Limitada (LLC)",
  individuo: "Individuo", sociedad: "Sociedad", sin_fines: "Sin fines de lucro",
};
const dash = (s?: string | null) => (s && s.trim() ? s.trim() : "—");

export function buildHeader480(p: BizProfile, year: number, periodLabel?: string): CedulaHeader {
  const addr = [p.fiscal_address, p.fiscal_city, p.fiscal_state, p.fiscal_zip]
    .map((x) => (x ?? "").trim()).filter(Boolean).join(", ");
  const st = (p.fiscal_state ?? "").toUpperCase();
  return {
    contribuyente: dash(p.legal_name), ein: dash(p.ein), direccion: addr || "—",
    registro_estado: dash(p.incorporation_number), registro_comerciante: dash(p.merchant_number),
    naturaleza: dash(p.business_type), tipo_entidad: ENTITY[p.entity_type ?? ""] ?? dash(p.entity_type),
    telefono: dash(p.contact_phone),
    lugar_incorporacion: st === "PR" ? "Doméstica (PR)" : (p.fiscal_state ? "Extranjera" : "—"),
    periodo: periodLabel ?? `Año contributivo ${year}`,
  };
}
