import { createContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { supabase } from "@shared/lib/supabase";
import { useSession } from "@shared/providers/SessionProvider";
import { defaultsFor, type ModuleAccess, type Perm } from "@admin/domain/module-access";
import { gateCan, toPlanBase, type PlanBase } from "@admin/domain/plan-modules";
import { billingState } from "@admin/domain/billing-state";
import { useMySubscription } from "@admin/application/useMySubscription.hook";
import type { AppRole } from "@admin/domain/admin.types";

export type ModuleAccessValue = { can: (mod: string, perm?: Perm) => boolean; access: ModuleAccess; plan: PlanBase | null };
export const ModuleAccessContext = createContext<ModuleAccessValue | null>(null);

// Gate real: llama get_my_module_access() UNA vez. override null -> defaults del rol; con datos -> permisos del empleado.
export function ModuleAccessProvider({ children }: { children: ReactNode }) {
  const { session } = useSession();
  const { sub, loading: subLoading } = useMySubscription();
  const [override, setOverride] = useState<ModuleAccess | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    void supabase.rpc("get_my_module_access").then(({ data }) => {
      setOverride((data as ModuleAccess | null) ?? null); setReady(true);
    });
  }, []);
  const value = useMemo<ModuleAccessValue>(() => {
    // Merge per-modulo (espejo de can_access_module en RLS): base = defaults del rol; override reemplaza por modulo.
    const access = { ...defaultsFor((session?.role as AppRole | null) ?? null), ...(override ?? {}) };
    // Gate de UI: rol ∩ plan (TECHO DURO). El plan oculta la vista a TODOS los roles, incluido ceo/coo
    // (LEY "gatea la vista, nunca el dato": solo UI, nunca el dato).
    // FAIL-SAFE (CERT #2): plan resuelto sin valor válido => piso 'plan_starter' (ya no fail-open: un tenant
    // sin plan real no ve Pro/Enterprise gratis). EXCEPCIÓN superadmin (plataforma): plan=null => revela todo.
    // Demo/grandfathered (NutriPrep/dev-test) se exentan por DATO (plan_enterprise en tenant_subscription), no por marca.
    // DEFENSA EN PROFUNDIDAD (CERT #2b): billing bloqueado (impago vencido/cancelado) => piso 'plan_starter' aunque
    // el plan_base diga Pro/Enterprise. Es la 2da capa, independiente del BillingGate app-wide: si ese overlay se
    // quitara o hubiera una ruta fuera de su árbol, el gate de módulos NO revela Pro igual. superadmin exento.
    const blocked = billingState(sub?.status, sub?.graceUntil ?? null, Date.now()).state === "blocked";
    const plan = session?.role === "superadmin" ? null : (blocked ? "plan_starter" : (toPlanBase(sub?.planBase) ?? "plan_starter"));
    return { access, plan, can: (mod, perm = "view") => gateCan(access, mod, perm, plan) };
  }, [override, session?.role, sub?.planBase, sub?.status, sub?.graceUntil]);
  if (!ready || subLoading) return <div className="grid min-h-screen place-items-center bg-background font-body text-sm text-muted-foreground">…</div>;
  return <ModuleAccessContext.Provider value={value}>{children}</ModuleAccessContext.Provider>;
}
