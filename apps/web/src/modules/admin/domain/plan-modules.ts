// BC admin — mapa plan -> módulos visibles (dimensión de PLAN del gate de UI). Puro.
// LEY "gatea la vista, nunca el dato": SOLO decide qué módulos se VEN; no gatea datos ni ejecución IA.
import { ACCESS_MODULES, type ModuleAccess, type Perm } from "@admin/domain/module-access";

export type PlanBase = "plan_starter" | "plan_pro" | "plan_enterprise";

// Starter = la card "solo quiero mi web": Ventas/CRM + Portal + Reportes + Soporte + Config + Planes.
const STARTER: string[] = [
  "dashboard", "leads", "marketing", "quotes", "billing", "orders",
  "customers", "reports", "support", "settings", "planes",
];

// Pro suma AR/Redes/Documentos + operaciones + finanzas + contabilidad (GL) + RRHH + Forense (add-on).
const PRO_ADDS: string[] = [
  "accounts_receivable", "redes", "documents",
  "routes", "income", "expenses", "payroll", "extraordinary", "inventory",
  "assets", "sales", "reconciliation", "recurring", "accounting",
  "evaluations", "observations", "training", "forense",
];

// Valores de la empresa (OPSP): LIBRE para cualquier plan (decisión dueño 2026-12-20) — lo gatea el
// rol/otorgamiento (can), NUNCA el plan. Sigue en el mapa de Enterprise para la matriz completa.
const VALORES: string[] = ["cv_destino", "cv_pilares", "cv_equipo", "cv_proceso", "cv_dominio"];
// Exentos del techo de plan: planRevela() los revela en todo plan (la visibilidad real la decide can()).
const PLAN_FREE = new Set(VALORES);

const PRO = [...STARTER, ...PRO_ADDS];
const ENTERPRISE = [...PRO, ...VALORES];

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
  if (PLAN_FREE.has(mod)) return true; // Valores (cv_*): libre para cualquier plan.
  if (!MANAGED.has(mod)) return true;
  return PLAN_MODULES[plan].includes(mod);
}

// Gate de UI por módulo = rol ∩ plan. El plan es TECHO DURO para TODOS los roles (incl. ceo/coo/superadmin):
// gestión ya NO saltea el plan. Reemplaza el viejo `isMgmt || planRevela`. plan nulo => fail-open vía planRevela.
export function gateCan(access: ModuleAccess, mod: string, perm: Perm, plan: PlanBase | null): boolean {
  return access[mod]?.[perm] === true && planRevela(mod, plan);
}

// Narrow seguro del plan_base crudo (RPC get_my_subscription) a PlanBase | null.
export function toPlanBase(raw: string | null | undefined): PlanBase | null {
  return raw === "plan_starter" || raw === "plan_pro" || raw === "plan_enterprise" ? raw : null;
}

// ── Navegación: qué SECCIONES del sidebar + enlaces sueltos ("agentes") revela cada plan.
// Gate por sección (no por ítem): los ítems con mod:"settings" o sin mod se escapan de can().
// Starter incluye medición real del landing: Campañas + Analytics (monitorea y promociona su web).
const STARTER_NAV = ["salesCrm", "landing", "landingCampaigns", "landingAnalytics", "reports"];
const PRO_NAV = [...STARTER_NAV, "operations", "inventory", "finance", "accounting",
  "hr", "management", "navRedes", "agentes", "sophia", "catConfig", "accessConfig"];

export const PLAN_NAV: Record<PlanBase, string[]> = {
  plan_starter: STARTER_NAV, plan_pro: PRO_NAV, plan_enterprise: PRO_NAV,
};

// ¿El plan revela esta clave de navegación (título de sección o enlace suelto)? null = fail-open.
export function planRevelaNav(key: string, plan: PlanBase | null): boolean {
  return plan === null ? true : PLAN_NAV[plan].includes(key);
}
