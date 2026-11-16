// Contexto del negocio — enums alineados con el onboarding de Omega (mismos nombres = contrato de la
// trilogía raisen). Ver docs-nucleo/CONTEXTO-NEGOCIO-NUCLEO.md.
export const INDUSTRIES = ["retail", "restaurante", "servicios", "salud", "educacion", "tecnologia", "inmobiliaria", "otros"] as const;
export const REGIONS = ["PR", "USA", "DO", "MX", "CO", "AR", "ES", "otros"] as const;
export const REGION_LABELS: Record<string, string> = {
  PR: "Puerto Rico", USA: "Estados Unidos", DO: "Rep. Dominicana", MX: "México",
  CO: "Colombia", AR: "Argentina", ES: "España", otros: "Otros",
};
export const SIZES = ["solo", "pequeno", "mediano", "grande"] as const;
export const SIZE_LABELS: Record<string, string> = { solo: "Solo (1)", pequeno: "Pequeño", mediano: "Mediano", grande: "Grande" };
// Goals NÚCLEO-flavored (negocio/finanzas, no marketing): lo que priorizan los agentes financieros.
export const GOALS = ["ventas", "rentabilidad", "liquidez", "crecimiento", "retencion", "eficiencia"] as const;

export type Competitor = { name: string; url?: string | null };
export type BusinessProfile = {
  industry?: string | null; regions?: string[] | null; municipio?: string | null; website?: string | null;
  niche?: string | null; vertical?: string | null;
  business_what?: string | null; business_to_whom?: string | null; business_diff?: string | null;
  business_size?: string | null; years_operating?: number | null;
  competitors?: Competitor[] | null; primary_goal?: string[] | null;
  goal_this_month?: string | null; goal_this_quarter?: string | null;
  revenue_target?: number | null; success_metric?: string | null;
};
