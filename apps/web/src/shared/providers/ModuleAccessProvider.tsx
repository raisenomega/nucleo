import { createContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { supabase } from "@shared/lib/supabase";
import { useSession } from "@shared/providers/SessionProvider";
import { defaultsFor, type ModuleAccess, type Perm } from "@admin/domain/module-access";
import { gateCan, toPlanBase, type PlanBase } from "@admin/domain/plan-modules";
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
    // (LEY "gatea la vista, nunca el dato": solo UI, nunca el dato). plan nulo = fail-open vía planRevela.
    // NOTA: el fail-safe de CERT #2 entró por error al mergear #10 y se revierte aquí; vuelve por PR #962
    // SOLO cuando el dueño aplique el grandfather (demo/Zramos/nutriprep → plan_enterprise), para no pisar el demo.
    const plan = toPlanBase(sub?.planBase);
    return { access, plan, can: (mod, perm = "view") => gateCan(access, mod, perm, plan) };
  }, [override, session?.role, sub?.planBase]);
  if (!ready || subLoading) return <div className="grid min-h-screen place-items-center bg-background font-body text-sm text-muted-foreground">…</div>;
  return <ModuleAccessContext.Provider value={value}>{children}</ModuleAccessContext.Provider>;
}
