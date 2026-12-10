import { useMemo, useState } from "react";
import { useSuperAdmin } from "@shared/hooks/useSuperAdmin";
import { useAgentAdmin } from "@cognition/application/useAgentAdmin.hook";
import { supabaseAgentAdminRepository } from "@cognition/infrastructure/supabase-agent-admin.repository";
import { supabaseAgentCatalogRepository } from "@cognition/infrastructure/supabase-agent-catalog.repository";
import { agentIcon } from "@cognition/presentation/agent-icon";
import { personaFor } from "@cognition/domain/agent-personas";
import { SyncPortalRedirectsButton } from "@cognition/presentation/SyncPortalRedirectsButton";

// Superadmin: clic en un tenant → toggles para activar/desactivar cada agente (provisional hasta Stripe).
export function AgentAccessAdminPage() {
  const { isSuperAdmin } = useSuperAdmin();
  const { tenants, agents, loading, setEnt, setDemo, setWeb } = useAgentAdmin(supabaseAgentAdminRepository, supabaseAgentCatalogRepository);
  const [sel, setSel] = useState<string | null>(null);
  const tenant = useMemo(() => tenants.find((t) => t.id === sel) ?? tenants[0], [tenants, sel]);
  if (!isSuperAdmin) return <p className="p-6 text-sm text-muted-foreground">Solo superadmin.</p>;
  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Acceso a agentes por tenant</h1>
          <p className="mt-1 text-sm text-muted-foreground">Activá o desactivá cada agente por cliente. Provisional hasta que Stripe lo haga automático.</p>
        </div>
        <SyncPortalRedirectsButton />
      </div>
      {loading ? <p className="mt-6 text-sm text-muted-foreground">Cargando…</p> : (
        <div className="mt-5 grid gap-6 md:grid-cols-[16rem_1fr]">
          <div className="space-y-1">
            {tenants.map((t) => (
              <button key={t.id} type="button" onClick={() => setSel(t.id)}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm ${tenant?.id === t.id ? "bg-secondary font-medium text-foreground" : "text-muted-foreground hover:bg-secondary"}`}>
                <span className="truncate">{t.legalName}</span><span className="shrink-0 rounded-full bg-secondary px-1.5 text-xs">{t.agents.length}</span>
              </button>
            ))}
          </div>
          {tenant && (
            <div className="space-y-2">
              <div className="flex items-center gap-3 rounded-lg border border-primary bg-primary/5 px-3 py-2">
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-foreground">Botón "Ver DEMO" (hero público)</p><p className="truncate text-xs text-muted-foreground">Prende el modo demo: muestra el botón y permite el auto-login sin registro.</p></div>
                <button type="button" onClick={() => void setDemo(tenant.id, !tenant.demoEnabled)} aria-pressed={tenant.demoEnabled} title={tenant.demoEnabled ? "Desactivar demo" : "Activar demo"}
                  className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${tenant.demoEnabled ? "bg-accent" : "bg-secondary"}`}>
                  <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-background transition-all ${tenant.demoEnabled ? "left-[22px]" : "left-0.5"}`} />
                </button>
              </div>
              <div className="flex items-center gap-3 rounded-lg border border-primary bg-primary/5 px-3 py-2">
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-foreground">Agente Web (vendedor del landing)</p><p className="truncate text-xs text-muted-foreground">Prende el agente de ventas del sitio público. Apagado = el widget no aparece y el chat no responde.</p></div>
                <button type="button" onClick={() => void setWeb(tenant.id, !tenant.webAgentEnabled)} aria-pressed={tenant.webAgentEnabled} title={tenant.webAgentEnabled ? "Desactivar agente web" : "Activar agente web"}
                  className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${tenant.webAgentEnabled ? "bg-accent" : "bg-secondary"}`}>
                  <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-background transition-all ${tenant.webAgentEnabled ? "left-[22px]" : "left-0.5"}`} />
                </button>
              </div>
              {agents.map((a) => {
                const on = tenant.agents.includes(a.code);
                const Icon = agentIcon(a.icon);
                return (
                  <div key={a.code} className="flex items-center gap-3 rounded-lg border border-border px-3 py-2">
                    <Icon className="h-5 w-5 shrink-0 text-foreground" />
                    <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-foreground">{personaFor(a.code).persona}</p><p className="truncate text-xs text-muted-foreground">{a.name} · ${a.pricingMonthly}/mes</p></div>
                    <button type="button" onClick={() => void setEnt(tenant.id, a.code, !on)} aria-pressed={on} title={on ? "Desactivar" : "Activar"}
                      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${on ? "bg-accent" : "bg-secondary"}`}>
                      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-background transition-all ${on ? "left-[22px]" : "left-0.5"}`} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
