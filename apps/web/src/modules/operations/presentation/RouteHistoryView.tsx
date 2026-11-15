import { useEffect, useMemo, useState } from "react";
import { useI18n } from "@shared/i18n";
import { supabase } from "@shared/lib/supabase";
import { formatCurrency } from "@shared/lib/format";
import { Pagination } from "@shared/components/Pagination";
import { fetchRouteHistory, type HistoryStop } from "@operations/infrastructure/route-history.repository";
import { RouteHistoryDetail } from "@operations/presentation/RouteHistoryDetail";

type Emp = { id: string; full_name: string };
type Period = "today" | "week" | "month" | "all";
const todayStr = new Date().toISOString().slice(0, 10);

// R9 · Historial de ruta: filtros (período/empleado/categoría/búsqueda) + tabla paginada estilo portal + detalle 360.
export function RouteHistoryView({ employees, onViewDay }: { employees: Emp[]; onViewDay: (date: string) => void }) {
  const { t } = useI18n();
  const [all, setAll] = useState<HistoryStop[]>([]);
  const [pm, setPm] = useState<Record<string, string>>({});
  const [period, setPeriod] = useState<Period>("month");
  const [empId, setEmpId] = useState(""); const [cat, setCat] = useState(""); const [q, setQ] = useState("");
  const [page, setPage] = useState(1); const [sel, setSel] = useState<HistoryStop | null>(null);
  useEffect(() => { void fetchRouteHistory().then(setAll); }, []);
  useEffect(() => { void supabase.from("categories").select("id,label").eq("kind", "payment_method").then(({ data }) => { const m: Record<string, string> = {}; for (const c of (data as { id: string; label: string }[] | null) ?? []) m[c.id] = c.label; setPm(m); }); }, []);
  const empName = (id: string) => employees.find((e) => e.id === id)?.full_name ?? "—";
  const cats = useMemo(() => [...new Set(all.map((x) => x.serviceType).filter(Boolean))].sort(), [all]);
  const inPeriod = (d: string) => period === "all" ? true : !d ? false : period === "today" ? d === todayStr : (Date.now() - new Date(d + "T00:00:00").getTime()) / 864e5 < (period === "week" ? 7 : 31);
  // Orden SIEMPRE de más reciente a más antigua (por fecha de ruta), sin importar el filtro de período.
  const rows = useMemo(() => all.filter((x) => inPeriod(x.routeDate) && (!empId || x.assignedTo === empId) && (!cat || x.serviceType === cat) && (!q.trim() || `${x.clientName} ${x.serviceType}`.toLowerCase().includes(q.trim().toLowerCase()))).sort((a, b) => b.routeDate.localeCompare(a.routeDate) || (b.completedAt ?? "").localeCompare(a.completedAt ?? "")), [all, period, empId, cat, q]);
  const visible = rows.slice((page - 1) * 12, page * 12);
  const chip = (p: Period, label: string) => <button type="button" onClick={() => { setPeriod(p); setPage(1); }} className={`rounded-full px-3 py-1 text-xs font-bold ${period === p ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>{label}</button>;
  const sb = "rounded-lg border border-border bg-background p-2 text-sm"; const th = "px-3 py-2 text-left font-bold";
  const badge = (st: string) => st === "Completada" ? "bg-green-500/10 text-green-600" : st === "No atendido" ? "bg-red-500/10 text-red-600" : "bg-secondary text-muted-foreground";
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {chip("today", t("today"))}{chip("week", t("thisWeek"))}{chip("month", t("thisMonth"))}{chip("all", t("filterAll"))}
        <select value={empId} onChange={(e) => { setEmpId(e.target.value); setPage(1); }} className={sb}><option value="">{t("allEmployees")}</option>{employees.map((e) => <option key={e.id} value={e.id}>{e.full_name}</option>)}</select>
        <select value={cat} onChange={(e) => { setCat(e.target.value); setPage(1); }} className={sb}><option value="">{t("allCategories")}</option>{cats.map((c) => <option key={c} value={c}>{c}</option>)}</select>
        <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder={t("clientName")} className={`${sb} min-w-[140px] flex-1`} />
      </div>
      <div className="hidden overflow-hidden rounded-lg border border-border bg-card md:block"><div className="overflow-x-auto"><table className="w-full text-sm">
        <thead className="bg-secondary text-xs uppercase text-muted-foreground"><tr><th className={th}>{t("date")}</th><th className={th}>{t("clientName")}</th><th className={th}>{t("whoAttended")}</th><th className={th}>{t("serviceType")}</th><th className={th}>{t("status")}</th><th className={`${th} text-right`}>{t("amount")}</th></tr></thead>
        <tbody>{visible.map((x) => (
          <tr key={x.id} onClick={() => setSel(x)} className="cursor-pointer border-t border-border hover:bg-secondary">
            <td className="px-3 py-2 text-muted-foreground">{x.routeDate}</td><td className="px-3 py-2 font-medium">{x.clientName || "—"}</td><td className="px-3 py-2 text-muted-foreground">{empName(x.assignedTo)}</td><td className="px-3 py-2">{x.serviceType || "—"}</td>
            <td className="px-3 py-2"><span className={`rounded px-1.5 py-0.5 text-xs font-bold ${badge(x.status)}`}>{x.status}</span></td>
            <td className="px-3 py-2 text-right font-semibold">{x.actualAmount != null ? formatCurrency(x.actualAmount) : "—"}</td>
          </tr>))}</tbody>
      </table></div></div>
      <div className="space-y-2 md:hidden">{visible.map((x) => (
        <button key={x.id} type="button" onClick={() => setSel(x)} className="block w-full rounded-lg border border-border bg-card p-3 text-left">
          <div className="flex justify-between"><span className="font-bold text-foreground">{x.clientName || "—"}</span><span className="text-sm font-semibold">{x.actualAmount != null ? formatCurrency(x.actualAmount) : "—"}</span></div>
          <p className="text-xs text-muted-foreground">{x.routeDate} · {x.serviceType} · {empName(x.assignedTo)}</p>
        </button>))}</div>
      <Pagination total={rows.length} page={page} onPageChange={setPage} />
      {sel && <RouteHistoryDetail stop={sel} employeeName={empName(sel.assignedTo)} paymentLabel={sel.paymentMethodId ? (pm[sel.paymentMethodId] ?? "—") : "—"} onClose={() => setSel(null)} onViewDay={(d) => { setSel(null); onViewDay(d); }} />}
    </div>
  );
}
