// Tipos del catálogo de agentes del Agent Center (leídos de agents_catalog). Puros.

export type AgentMesa = "finanzas_fiscal" | "comercial" | "operaciones" | "compliance" | "inteligencia";
export type AgentTier = "haiku" | "sonnet" | "opus";

export interface CatalogAgent {
  readonly code: string;
  readonly name: string; // name_es
  readonly nameEn: string;
  readonly mesa: AgentMesa;
  readonly description: string; // description_es
  readonly descriptionEn: string;
  readonly modelTier: AgentTier;
  readonly pricingMonthly: number;
  readonly icon: string; // nombre de icono lucide (PascalCase), nunca emoji
}

export const MESA_LABEL: Record<AgentMesa, string> = {
  finanzas_fiscal: "Finanzas y Fiscal",
  comercial: "Comercial",
  operaciones: "Operaciones",
  compliance: "Compliance",
  inteligencia: "Inteligencia Estratégica",
};

export const MESA_LABEL_EN: Record<AgentMesa, string> = {
  finanzas_fiscal: "Finance & Tax",
  comercial: "Sales",
  operaciones: "Operations",
  compliance: "Compliance",
  inteligencia: "Strategic Intelligence",
};
