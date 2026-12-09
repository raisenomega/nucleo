import { useEffect, useState } from "react";
import { createFileRoute, Navigate } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { supabase } from "@shared/lib/supabase";
import { useI18n } from "@shared/i18n";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { useSession } from "@shared/providers/SessionProvider";
import { useRoutes } from "@operations/application/useRoutes.hook";
import { supabaseRouteRepository } from "@operations/infrastructure/supabase-route.repository";
import { RouteDayView } from "@operations/presentation/RouteDayView";
import { RouteHistoryView } from "@operations/presentation/RouteHistoryView";

export const Route = createFileRoute("/_authenticated/routes")({
  component: RoutesPage,
  // 2.4b: "Agendar servicio" desde el dossier navega con ?customer=… para pre-llenar la 1ª parada.
  validateSearch: (s: Record<string, unknown>) => ({ customer: typeof s.customer === "string" ? s.customer : undefined, cname: typeof s.cname === "string" ? s.cname : undefined, cphone: typeof s.cphone === "string" ? s.cphone : undefined, caddr: typeof s.caddr === "string" ? s.caddr : undefined }),
});
type Emp = { id: string; full_name: string }; type Vehicle = { id: string; name: string };

function RoutesPage() {
  const { t } = useI18n();
  const { can } = useModuleAccess();
  const { session } = useSession();
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const m = useRoutes(supabaseRouteRepository, date);
  const [emps, setEmps] = useState<Emp[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [viewing, setViewing] = useState<string | null>(null);
  const [view, setView] = useState<"day" | "history">("history");
  const search = Route.useSearch();
  useEffect(() => { void supabase.from("profiles").select("id, full_name").then(({ data }) => setEmps((data as Emp[] | null) ?? [])); }, []);
  useEffect(() => { void supabase.from("tenant_assets").select("id, name").eq("asset_type", "vehicle").eq("is_active", true).in("status", ["active", "in_use"]).order("name").then(({ data }) => setVehicles((data as Vehicle[] | null) ?? [])); }, []);
  if (!can("routes", "view")) return <Navigate to="/dashboard" />;
  const tog = (v: "day" | "history", l: string) => <button type="button" onClick={() => setView(v)} className={`rounded-full px-3 py-1.5 text-sm font-bold ${view === v ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>{l}</button>;
  return (
    <div className="space-y-6 p-4 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-xl font-bold text-foreground md:text-3xl">{t("routes")}</h1>
        <div className="flex flex-wrap items-center gap-2">
          {tog("history", t("routeHistory"))}{tog("day", t("rhByDay"))}
          {view === "day" && <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="rounded-lg border border-border bg-background p-2 text-sm" />}
          {view === "day" && can("routes", "create") && <button type="button" onClick={() => setEditing("new")} className="flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-body font-bold text-primary-foreground"><Plus className="h-4 w-4" /> {t("newRoute")}</button>}
        </div>
      </div>
      {view === "history"
        ? <RouteHistoryView employees={emps} onViewDay={(d) => { setDate(d); setView("day"); }} />
        : <RouteDayView m={m} emps={emps} vehicles={vehicles} search={search} canEdit={can("routes", "edit")} tenantId={session?.tenantId ?? ""} editing={editing} setEditing={setEditing} viewing={viewing} setViewing={setViewing} />}
    </div>
  );
}
