// Agent Packs — "Pricing & Plans 2026" · pág. 02. Bilingüe (no existen en la landing oficial, viven aquí).
export type Pack = { name: string; subtitleEs: string; subtitleEn: string; agents: string; includesEs: string; includesEn: string; price: string; sku: string; recommended?: boolean };

export const AGENT_PACKS: Pack[] = [
  { name: "Escuadrón Completo", subtitleEs: "LOS 21 AGENTES IA", subtitleEn: "ALL 21 AI AGENTS", agents: "21", sku: "pack_enterprise", recommended: true, price: "199",
    includesEs: "Add-on para CUALQUIER plan: activa el escuadrón completo de 21 agentes IA — Contador · Oficial de Rentas · Vendedor · Cobros · Despachador · CFO Virtual · Contralor (GAAP) · Customer Success · Credit Intelligence · HR Manager (Ley 4-2017 PR) · Procurement · Benchmark · Auditor Interno (forense) · Treasury & Cash · COO Virtual · Inventario · Safety OSHA/PROSHA · Legal PR · Aduanas · Geopolítica · M&A Valuation.",
    includesEn: "Add-on for ANY plan: activates the full squad of 21 AI agents — Accountant · Tax Officer · Salesperson · Collections · Dispatcher · Virtual CFO · Controller (GAAP) · Customer Success · Credit Intelligence · HR Manager (PR Act 4-2017) · Procurement · Benchmark · Internal Auditor (forensic) · Treasury & Cash · Virtual COO · Inventory · OSHA/PROSHA Safety · PR Legal · Customs · Geopolitics · M&A Valuation." },
];
