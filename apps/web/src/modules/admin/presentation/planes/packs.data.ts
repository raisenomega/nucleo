// Agent Packs — "Pricing & Plans 2026" · pág. 02. Bilingüe (no existen en la landing oficial, viven aquí).
export type Pack = { name: string; subtitleEs: string; subtitleEn: string; agents: string; includesEs: string; includesEn: string; price: string; sku: string; recommended?: boolean };

export const AGENT_PACKS: Pack[] = [
  { name: "Essentials", subtitleEs: "VENTAS, COBROS Y CUMPLIMIENTO", subtitleEn: "SALES, COLLECTIONS & COMPLIANCE", agents: "5", sku: "pack_essentials", price: "149",
    includesEs: "Incluye: Contador IA (OCR WhatsApp) · Oficial de Rentas IA (SURI, 480.6, W-2PR) · Vendedor IA (cualifica leads 24/7) · Agente de Cobros (dunning escalado) · Despachador (rutas + Google Maps).",
    includesEn: "Includes: AI Accountant (WhatsApp OCR) · AI Tax Officer (SURI, 480.6, W-2PR) · AI Salesperson (qualifies leads 24/7) · Collections Agent (escalated dunning) · Dispatcher (routes + Google Maps)." },
  { name: "Professional", subtitleEs: "EQUIPO ADMINISTRATIVO COMPLETO", subtitleEn: "FULL ADMINISTRATIVE TEAM", agents: "12", sku: "pack_professional", recommended: true, price: "399",
    includesEs: "Essentials + añade: CFO Virtual · Contralor (cierre GAAP) · Customer Success · Credit Intelligence · HR Manager (Ley 4-2017 PR) · Procurement (anomaly detection) · Benchmark vs tu vertical.",
    includesEn: "Essentials + adds: Virtual CFO · Controller (GAAP close) · Customer Success · Credit Intelligence · HR Manager (PR Act 4-2017) · Procurement (anomaly detection) · Benchmark vs your vertical." },
  { name: "Enterprise Complete", subtitleEs: "ESCUADRÓN EJECUTIVO COMPLETO", subtitleEn: "FULL EXECUTIVE SQUAD", agents: "21", sku: "pack_enterprise", price: "899",
    includesEs: "Professional + añade: Auditor Interno (fraude + fiscal forense) · Treasury & Cash · COO Virtual · Inventario · Safety OSHA/PROSHA · Legal Compliance PR · Aduanas e Importaciones · Geopolítica/Trade Risk · M&A Valuation.",
    includesEn: "Professional + adds: Internal Auditor (fraud + forensic tax) · Treasury & Cash · Virtual COO · Inventory · OSHA/PROSHA Safety · PR Legal Compliance · Customs & Imports · Geopolitics/Trade Risk · M&A Valuation." },
];
