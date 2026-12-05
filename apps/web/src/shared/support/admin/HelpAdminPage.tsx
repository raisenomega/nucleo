import { useEffect, useMemo, useState } from "react";
import { Navigate } from "@tanstack/react-router";
import { Loader2, LifeBuoy } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useSuperAdmin } from "@shared/hooks/useSuperAdmin";
import { listHelpAdmin, type AdminTicketRow } from "@shared/support/admin-list-help";
import { HelpTenantList, type TenantGroup } from "@shared/support/admin/HelpTenantList";
import { HelpTenantProfile } from "@shared/support/admin/HelpTenantProfile";
import { HelpTicketList } from "@shared/support/admin/HelpTicketList";
import { HelpCaseView } from "@shared/support/admin/HelpCaseView";
import { SophiaModeSwitch } from "@shared/support/admin/SophiaModeSwitch";
import { SophiaReportsCard } from "@shared/support/admin/SophiaReportsCard";
import { SophiaQueriesCard } from "@shared/support/admin/SophiaQueriesCard";

// Consola super-admin del Centro de Ayuda: tenants (izq) -> timeline de tickets (centro) -> hilo + responder.
export function HelpAdminPage() {
  const { t } = useI18n();
  const { isSuperAdmin } = useSuperAdmin();
  const [rows, setRows] = useState<AdminTicketRow[] | null>(null);
  const [tenant, setTenant] = useState<string | null>(null);
  const [ticket, setTicket] = useState<string | null>(null);
  const load = () => void listHelpAdmin().then(setRows);
  useEffect(load, []);
  const groups = useMemo<TenantGroup[]>(() => {
    const map = new Map<string, TenantGroup>();
    for (const r of rows ?? []) {
      const g = map.get(r.tenant_id) ?? { id: r.tenant_id, name: r.tenant_name, open: 0, answered: 0, total: 0 };
      g.total++; if (r.status === "open") g.open++; else if (r.status === "answered") g.answered++;
      map.set(r.tenant_id, g);
    }
    return [...map.values()];
  }, [rows]);
  const ticketsOfTenant = useMemo(() => (rows ?? []).filter((r) => r.tenant_id === tenant), [rows, tenant]);
  if (!isSuperAdmin) return <Navigate to="/dashboard" />;
  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <LifeBuoy className="h-6 w-6 shrink-0 text-primary" />
          <div><h1 className="font-display text-2xl font-bold text-foreground">{t("helpCenter")}</h1>
            <p className="text-sm text-muted-foreground">{t("hcConsoleSubtitle")}</p></div>
        </div>
        <SophiaModeSwitch />
      </div>
      {rows === null ? <div className="mt-6 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
        : rows.length === 0 ? <p className="mt-6 text-sm text-muted-foreground">{t("hcEmpty")}</p>
        : <div className="mt-5 grid gap-6 md:grid-cols-[22rem_1fr]">
            <div className="space-y-3">
              <SophiaReportsCard />
              <SophiaQueriesCard />
              <HelpTenantList groups={groups} sel={tenant} onSel={(id) => { setTenant(id); setTicket(null); }} />
              {tenant ? <HelpTenantProfile id={tenant} /> : null}
            </div>
            <div className="flex min-h-[24rem] flex-col">
              {ticket ? <HelpCaseView id={ticket} onChanged={load} onBack={() => setTicket(null)} />
                : tenant ? <HelpTicketList rows={ticketsOfTenant} onOpen={setTicket} />
                : <p className="text-sm text-muted-foreground">{t("hcSelectTenant")}</p>}
            </div>
          </div>}
    </div>
  );
}
