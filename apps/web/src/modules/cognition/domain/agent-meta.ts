// Código de agente → nombre legible + mesa, para la vista de backlog (sin cargar el catálogo). Puro.
export const AGENT_META: Record<string, { label: string; mesa: string }> = {
  cfo_virtual: { label: "CFO Virtual", mesa: "Finanzas y Fiscal" },
  oficial_rentas: { label: "Oficial de Rentas", mesa: "Finanzas y Fiscal" },
  contralor: { label: "Contralor", mesa: "Finanzas y Fiscal" },
  contador: { label: "Contador", mesa: "Finanzas y Fiscal" },
  treasury: { label: "Treasury", mesa: "Finanzas y Fiscal" },
  collector: { label: "Collector", mesa: "Finanzas y Fiscal" },
  auditor_interno: { label: "Auditor Interno", mesa: "Finanzas y Fiscal" },
  vendedor: { label: "Vendedor IA", mesa: "Comercial" },
  customer_success: { label: "Customer Success", mesa: "Comercial" },
  credit_intel: { label: "Credit Intel", mesa: "Comercial" },
  coo_virtual: { label: "COO Virtual", mesa: "Operaciones" },
  inventario: { label: "Inventario", mesa: "Operaciones" },
  despachador: { label: "Despachador", mesa: "Operaciones" },
  hr_manager: { label: "HR Manager", mesa: "Operaciones" },
  procurement: { label: "Procurement", mesa: "Operaciones" },
  safety: { label: "Safety", mesa: "Operaciones" },
  legal_pr: { label: "Legal/Compliance PR", mesa: "Compliance" },
  aduanas_pr: { label: "Aduanas PR", mesa: "Compliance" },
  geopolitica: { label: "Geopolítica", mesa: "Inteligencia" },
  benchmark: { label: "Benchmark", mesa: "Inteligencia" },
  ma_valuation: { label: "M&A / Valuation", mesa: "Inteligencia" },
};
// mesa_colectiva NO va en AGENT_META (eso lo listaría como agente en el Informe/chips); solo su rótulo acá.
export const agentMeta = (code: string): { label: string; mesa: string } =>
  AGENT_META[code] ?? (code === "mesa_colectiva" ? { label: "Mesa Colectiva", mesa: "Operaciones" } : { label: code, mesa: "—" });

export const ST_LABEL: Record<string, string> = {
  pendiente: "Pendiente", en_revision: "En revisión", fix_sometido: "Fix sometido", solucionado: "Solucionado", cerrado: "Cerrado",
};
