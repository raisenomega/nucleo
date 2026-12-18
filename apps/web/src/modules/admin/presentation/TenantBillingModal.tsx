import { useCallback, useEffect, useState } from "react";
import { X, CreditCard } from "lucide-react";
import type { TenantBillingDetail } from "@admin/application/usePlatformTenants.hook";
import { TenantBillingActions } from "@admin/presentation/TenantBillingActions";

type Action = "reactivate" | "extend_grace" | "suspend";

const PLAN: Record<string, string> = { plan_starter: "Starter", plan_pro: "Pro", plan_enterprise: "Enterprise" };
const money = (n: number | null) => (n == null ? "—" : `$${Number(n).toLocaleString("en-US")}`);

// Detalle extendido de un tenant (modal). Planes+precios, add-ons y usuarios. Los campos de Stripe
// (próximo cobro / IDs) salen "pendiente" hasta que haya cobro real (R5.2).
export function TenantBillingModal({ tenantId, loadDetail, setLifecycle, onClose }: {
  tenantId: string; loadDetail: (id: string) => Promise<TenantBillingDetail | null>;
  setLifecycle: (id: string, a: Action) => Promise<void>; onClose: () => void;
}) {
  const [d, setD] = useState<TenantBillingDetail | null>(null);
  const reload = useCallback(() => loadDetail(tenantId).then(setD), [tenantId, loadDetail]);
  useEffect(() => { void reload(); }, [reload]);
  const onAct = async (a: Action) => { await setLifecycle(tenantId, a); await reload(); };
  const row = "flex justify-between gap-4 border-b border-border py-1.5 text-sm";
  const pend = <span className="text-xs italic text-muted-foreground">pendiente — se activa con el primer cobro</span>;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4" onClick={onClose}>
      <div className="mt-8 w-full max-w-lg rounded-xl border border-border bg-card p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-foreground">{d?.legalName ?? "…"}</h3>
          <button type="button" onClick={onClose} aria-label="Cerrar"><X className="h-5 w-5" /></button>
        </div>
        {!d ? <p className="text-sm text-muted-foreground">Cargando…</p> : (
          <div className="space-y-4">
            <section>
              <h4 className="mb-1 flex items-center gap-2 text-sm font-bold text-foreground"><CreditCard className="h-4 w-4 text-accent" />Plan</h4>
              <div className={row}><span className="text-muted-foreground">Plan</span><span className="font-semibold">{d.plan.planBase ? (PLAN[d.plan.planBase] ?? d.plan.planBase) : "—"} · {money(d.plan.amount)}/mes</span></div>
              <div className={row}><span className="text-muted-foreground">Estado</span><span className="font-semibold">{d.plan.status ?? "—"}</span></div>
              <div className={row}><span className="text-muted-foreground">Próximo cobro</span><span>{d.plan.currentPeriodEnd ? d.plan.currentPeriodEnd.slice(0, 10) : pend}</span></div>
              <div className={row}><span className="text-muted-foreground">Cliente Stripe</span><span className="font-mono text-xs">{d.plan.stripeCustomerId ?? pend}</span></div>
            </section>
            <section>
              <h4 className="mb-1 text-sm font-bold text-foreground">Add-ons</h4>
              {d.addons.map((a) => (
                <div key={a.code} className={row}>
                  <span className={a.active ? "font-medium text-foreground" : "text-muted-foreground"}>{a.name}</span>
                  <span className={a.active ? "font-semibold text-accent" : "text-xs text-muted-foreground"}>{a.active ? `${money(a.amount)}/mes · activo` : "no activo"}</span>
                </div>
              ))}
              {d.agents.length > 0 && <div className={row}><span className="text-muted-foreground">Agentes activos</span><span className="font-semibold">{d.agents.length}</span></div>}
            </section>
            <section>
              <div className={row}><span className="text-muted-foreground">Usuarios</span><span className="font-semibold">{d.usersCount}</span></div>
              <div className={row}><span className="text-muted-foreground">Cliente desde</span><span>{d.createdAt ? d.createdAt.slice(0, 10) : "—"}</span></div>
            </section>
            {!d.isDemo && <TenantBillingActions status={d.plan.status} graceUntil={d.plan.graceUntil} onAct={onAct} />}
          </div>
        )}
      </div>
    </div>
  );
}
