// Agent Packs — reproducción fiel de "Pricing & Plans 2026" · pág. 02 AGENT PACKS.
export type Pack = { name: string; subtitle: string; agents: string; includes: string; price: string; sku: string; recommended?: boolean };

export const AGENT_PACKS: Pack[] = [
  { name: "Essentials", subtitle: "VENTAS, COBROS Y CUMPLIMIENTO", agents: "5", sku: "pack_essentials",
    includes: "Incluye: Contador IA (OCR WhatsApp) · Oficial de Rentas IA (SURI, 480.6, W-2PR) · Vendedor IA (cualifica leads 24/7) · Agente de Cobros (dunning escalado) · Despachador (rutas + Google Maps).",
    price: "149" },
  { name: "Professional", subtitle: "EQUIPO ADMINISTRATIVO COMPLETO", agents: "12", sku: "pack_professional", recommended: true,
    includes: "Essentials + añade: CFO Virtual · Contralor (cierre GAAP) · Customer Success · Credit Intelligence · HR Manager (Ley 4-2017 PR) · Procurement (anomaly detection) · Benchmark vs tu vertical.",
    price: "399" },
  { name: "Enterprise Complete", subtitle: "ESCUADRÓN EJECUTIVO COMPLETO", agents: "21", sku: "pack_enterprise",
    includes: "Professional + añade: Auditor Interno (fraude + fiscal forense) · Treasury & Cash · COO Virtual · Inventario · Safety OSHA/PROSHA · Legal Compliance PR · Aduanas e Importaciones · Geopolítica/Trade Risk · M&A Valuation.",
    price: "899" },
];

export const SAVINGS: { pack: string; individual: string; packPrice: string; discount: string }[] = [
  { pack: "Essentials · 5 agentes", individual: "$575 / mes", packPrice: "$149 / mes", discount: "74% de descuento" },
  { pack: "Professional · 12 agentes", individual: "$1,358 / mes", packPrice: "$399 / mes", discount: "71% de descuento" },
  { pack: "Enterprise Complete · 21 agentes", individual: "$2,389 / mes", packPrice: "$899 / mes", discount: "62% de descuento" },
];
