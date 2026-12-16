// BC admin — mapa plan -> módulos visibles (dimensión de PLAN del gate de UI). Puro.
// LEY "gatea la vista, nunca el dato": SOLO decide qué módulos se VEN; no gatea datos ni ejecución IA.
import { ACCESS_MODULES } from "@admin/domain/module-access";

export type PlanBase = "plan_starter" | "plan_pro" | "plan_enterprise";

// Starter "solo quiero mi web": Ventas/CRM + portal + reportes de ventas. Sin ops/finanzas/contabilidad/IA.
const STARTER: string[] = [
  "dashboard", "leads", "marketing", "quotes", "billing", "orders",
  "customers", "accounts_receivable", "reports", "redes", "support",
  "documents", "settings", "planes",
];

// Pro suma operaciones + finanzas + contabilidad (GL) + RRHH + Forense (destrabado aparte por add-on).
const PRO_ADDS: string[] = [
  "routes", "income", "expenses", "payroll", "extraordinary", "inventory",
  "assets", "sales", "reconciliation", "recurring", "accounting",
  "evaluations", "observations", "training", "forense",
];

// Enterprise suma gobernanza (sesiones de Valores). El resto de gobernanza vive en otras piezas.
const ENTERPRISE_ADDS: string[] = ["cv_destino", "cv_pilares", "cv_equipo", "cv_proceso", "cv_dominio"];

const PRO = [...STARTER, ...PRO_ADDS];
const ENTERPRISE = [...PRO, ...ENTERPRISE_ADDS];

export const PLAN_MODULES: Record<PlanBase, string[]> = {
  plan_starter: STARTER,
  plan_pro: PRO,
  plan_enterprise: ENTERPRISE,
};

// Universo de módulos gobernados por el gate de plan (los que existen en la matriz de accesos).
const MANAGED = new Set(ACCESS_MODULES.map((m) => m.key));

// ¿El plan REVELA este módulo? Solo la dimensión de plan — el rol y los add-ons gatean aparte.
// plan nulo/desconocido => fail-open (true): la vista no se endurece hasta que el plan es real (R5/Stripe).
// módulo fuera de la matriz => true (seguridad para claves futuras aún no mapeadas).
export function planRevela(mod: string, plan: PlanBase | null): boolean {
  if (plan === null) return true;
  if (!MANAGED.has(mod)) return true;
  return PLAN_MODULES[plan].includes(mod);
}

// Narrow seguro del plan_base crudo (RPC get_my_subscription) a PlanBase | null.
export function toPlanBase(raw: string | null | undefined): PlanBase | null {
  return raw === "plan_starter" || raw === "plan_pro" || raw === "plan_enterprise" ? raw : null;
}
