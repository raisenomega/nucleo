import { createContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { supabase } from "@shared/lib/supabase";
import { useSession } from "@shared/providers/SessionProvider";
import { defaultsFor, type ModuleAccess, type Perm } from "@admin/domain/module-access";
import { planRevela, toPlanBase, type PlanBase } from "@admin/domain/plan-modules";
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
    // Gate de UI: rol ∩ plan. planRevela SOLO oculta la vista (LEY "gatea la vista, nunca el dato");
    // plan nulo = fail-open (no endurece hasta que el plan es real, R5/Stripe).
    // Gestión (ceo/coo/superadmin) ve TODO por rol: el plan NO le oculta módulos ni sesiones.
    const plan = toPlanBase(sub?.planBase);
    const isMgmt = ["ceo", "coo", "superadmin"].includes((session?.role as string) ?? "");
    return { access, plan, can: (mod, perm = "view") => access[mod]?.[perm] === true && (isMgmt || planRevela(mod, plan)) };
  }, [override, session?.role, sub?.planBase]);
  if (!ready || subLoading) return <div className="grid min-h-screen place-items-center bg-background font-body text-sm text-muted-foreground">…</div>;
  return <ModuleAccessContext.Provider value={value}>{children}</ModuleAccessContext.Provider>;
}
