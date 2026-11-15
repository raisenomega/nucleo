import { useEffect, useState } from "react";
import { createFileRoute, Navigate } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { supabase } from "@shared/lib/supabase";
import { useI18n } from "@shared/i18n";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { useSession } from "@shared/providers/SessionProvider";
import { useRoutes } from "@operations/application/useRoutes.hook";
import { supabaseRouteRepository } from "@operations/infrastructure/supabase-route.repository";
import { RouteForm } from "@operations/presentation/RouteForm";
import { RouteTable } from "@operations/presentation/RouteTable";
import { RouteDetail } from "@operations/presentation/RouteDetail";
import type { RouteFormData, EditableStop, CompletePayload } from "@operations/domain/route.types";

export const Route = createFileRoute("/_authenticated/routes")({
  component: RoutesPage,
  // 2.4b: "Agendar servicio" desde el dossier navega con ?customer=… para pre-llenar la 1ª parada.
  validateSearch: (s: Record<string, unknown>) => ({ customer: typeof s.customer === "string" ? s.customer : undefined, cname: typeof s.cname === "string" ? s.cname : undefined, cphone: typeof s.cphone === "string" ? s.cphone : undefined, caddr: typeof s.caddr === "string" ? s.caddr : undefined }),
});
type Emp = { id: string; full_name: string };
type Vehicle = { id: string; name: string };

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
  const search = Route.useSearch();
  const prefillStops: EditableStop[] | undefined = search.customer ? [{ clientName: search.cname ?? "", address: search.caddr ?? "", city: "", serviceType: "", scheduledTime: "", estimatedAmount: 0, notes: "", phone: search.cphone ?? "", customerId: search.customer, salesOrderId: null }] : undefined;
  useEffect(() => { if (search.customer) setEditing("new"); }, [search.customer]);
  useEffect(() => { void supabase.from("profiles").select("id, full_name").then(({ data }) => setEmps((data as Emp[] | null) ?? [])); }, []);
  useEffect(() => { void supabase.from("tenant_assets").select("id, name").eq("asset_type", "vehicle").eq("is_active", true).in("status", ["active", "in_use"]).order("name").then(({ data }) => setVehicles((data as Vehicle[] | null) ?? [])); }, []);

  async function submit(d: RouteFormData, stops: EditableStop[]) {
    const editId = editing && editing !== "new" ? editing : null;
    const r = editId ? await m.update(editId, d) : await m.create(d, stops);
    if (r.ok && editId) await m.syncStops(editId, stops, m.stops);
    window.alert(r.ok ? "Guardado exitoso" : r.error); if (r.ok) setEditing(null);
  }
  // Al completar una parada capturamos la posición del dispositivo (verificación real de visita, sin geocoding).
  const captureCoords = (id: string) => { if (typeof navigator !== "undefined" && navigator.geolocation) navigator.geolocation.getCurrentPosition((pos) => void m.updateStop(id, { lat: pos.coords.latitude, lng: pos.coords.longitude }), () => undefined, { enableHighAccuracy: true, timeout: 10000 }); };
  const doPay = (id: string, p: CompletePayload) => { captureCoords(id); void m.recordPayment(id, p).then((r) => { if (!r.ok) window.alert(r.error); }); };
  const doNotAttended = (id: string, reason: string) => void m.setNotAttended(id, reason).then((r) => { if (!r.ok) window.alert(r.error); });
  const doEvidence = (id: string, phase: "before" | "after", paths: string[]) =>
    void m.saveStopEvidence(id, phase, paths).then((r) => { if (!r.ok) window.alert(r.error); });
  const doMarkDone = (id: string) => { captureCoords(id); void m.completeStop(id).then((r) => { if (!r.ok) window.alert(r.error); }); };
  if (!can("routes", "view")) return <Navigate to="/dashboard" />;
  const cur = m.routes.find((r) => r.id === editing);
  const initial = cur ? { routeDate: cur.routeDate, assignedTo: cur.assignedTo, notes: cur.notes ?? "", assetId: cur.assetId ?? "" } : undefined;
  const viewRoute = m.routes.find((r) => r.id === viewing);
  return (
    <div className="space-y-6 p-4 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-xl font-bold text-foreground md:text-3xl">{t("routes")}</h1>
        <div className="flex items-center gap-2">
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="rounded-lg border border-border bg-background p-2 text-sm" />
          {can("routes", "create") && <button type="button" onClick={() => setEditing("new")} className="flex items-center gap-2 rounded-lg bg-primary text-primary-foreground px-3 py-2 text-sm font-body font-bold"><Plus className="h-4 w-4" /> {t("newRoute")}</button>}
        </div>
      </div>
      {editing !== null && <RouteForm key={editing === "new" ? (search.customer ?? "new") : editing} employees={emps} vehicles={vehicles} initial={initial}
        initialStops={editing !== "new" ? m.stops : undefined} prefillStops={editing === "new" ? prefillStops : undefined} onSubmit={submit} onCancel={() => setEditing(null)} />}
      <RouteTable rows={m.routes} employees={emps} onView={(id) => { setViewing(id); m.setActive(id); }}
        onEdit={can("routes", "edit") ? (id) => { setEditing(id); m.setActive(id); } : undefined}
        onVoid={m.voidRow} onDeleteForever={m.remove} />
      {viewRoute && <RouteDetail route={viewRoute} stops={m.stops} employees={emps} tenantId={session?.tenantId ?? ""} onClose={() => setViewing(null)}
        onPay={doPay} onNotAttended={doNotAttended} onEvidence={doEvidence} onMarkDone={doMarkDone} />}
    </div>
  );
}
