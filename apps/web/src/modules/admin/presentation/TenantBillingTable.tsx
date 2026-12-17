import { useState } from "react";
import { Eye, ShieldCheck, Bot } from "lucide-react";
import { Pagination } from "@shared/components/Pagination";
import type { TenantBillingRow } from "@admin/application/usePlatformTenants.hook";

const PLAN: Record<string, string> = { plan_starter: "Starter", plan_pro: "Pro", plan_enterprise: "Enterprise" };
const money = (n: number | null) => (n == null ? "—" : `$${Number(n).toLocaleString("en-US")}`);

// Grilla del cockpit "Mis Ingresos": una fila por tenant, 12/página, clic abre el modal.
export function TenantBillingTable({ rows, onView }: { rows: readonly TenantBillingRow[]; onView: (id: string) => void }) {
  const [page, setPage] = useState(1);
  const visible = rows.slice((page - 1) * 12, page * 12);
  const th = "px-3 py-2 text-left font-bold";
  if (rows.length === 0) return <p className="rounded-lg border border-dashed border-border bg-card/50 p-6 text-center text-sm text-muted-foreground">Sin tenants en esta vista.</p>;
  return (
    <>
      <div className="overflow-hidden rounded-lg border border-border bg-card"><div className="overflow-x-auto"><table className="w-full text-sm">
        <thead className="bg-secondary text-xs uppercase text-muted-foreground"><tr>
          <th className={th}>Tenant</th><th className={th}>Plan</th><th className={`${th} text-right`}>Mensual</th><th className={th}>Estado</th>
          <th className={th}>Add-ons</th><th className={`${th} text-right`}>Usuarios</th><th className={th}>Alta</th><th className={th}>Próximo cobro</th><th className={`${th} text-right`}>Ver</th>
        </tr></thead>
        <tbody>{visible.map((r) => (
          <tr key={r.id} onClick={() => onView(r.id)} className="cursor-pointer border-t border-border hover:bg-secondary">
            <td className="px-3 py-2 font-medium">{r.legalName}{r.isDemo && <span className="ml-1 rounded bg-secondary px-1.5 py-0.5 text-[10px] font-bold uppercase text-muted-foreground">demo</span>}</td>
            <td className="px-3 py-2">{r.planBase ? (PLAN[r.planBase] ?? r.planBase) : "—"}</td>
            <td className="px-3 py-2 text-right font-semibold">{money(r.planAmount)}</td>
            <td className="px-3 py-2"><span className="rounded bg-secondary px-1.5 py-0.5 text-xs font-bold">{r.status ?? "—"}</span></td>
            <td className="px-3 py-2"><span className="flex items-center gap-2 text-muted-foreground">{r.forense && <ShieldCheck className="h-4 w-4 text-accent" aria-label="Forense" />}{r.packCode === "pack_enterprise" && <span className="rounded bg-accent/10 px-1.5 py-0.5 text-[10px] font-bold text-accent">PACK 21</span>}{r.agentsCount > 0 && <span className="flex items-center gap-0.5 text-xs"><Bot className="h-3.5 w-3.5" />{r.agentsCount}</span>}{!r.forense && r.packCode !== "pack_enterprise" && r.agentsCount === 0 && "—"}</span></td>
            <td className="px-3 py-2 text-right">{r.usersCount}</td>
            <td className="px-3 py-2 text-muted-foreground">{r.createdAt ? r.createdAt.slice(0, 10) : "—"}</td>
            <td className="px-3 py-2 text-muted-foreground">{r.currentPeriodEnd ? r.currentPeriodEnd.slice(0, 10) : <span className="text-xs italic">pendiente</span>}</td>
            <td className="px-3 py-2 text-right" onClick={(e) => e.stopPropagation()}><button type="button" onClick={() => onView(r.id)} aria-label="Ver detalle"><Eye className="h-4 w-4" /></button></td>
          </tr>))}</tbody>
      </table></div></div>
      <Pagination total={rows.length} page={page} onPageChange={setPage} />
    </>
  );
}
