import { useEffect } from "react";
import { RouteForm } from "@operations/presentation/RouteForm";
import { RouteTable } from "@operations/presentation/RouteTable";
import { RouteDetail } from "@operations/presentation/RouteDetail";
import { useRoutes } from "@operations/application/useRoutes.hook";
import type { RouteFormData, EditableStop } from "@operations/domain/route.types";

type M = ReturnType<typeof useRoutes>;
type Emp = { id: string; full_name: string }; type Vehicle = { id: string; name: string };
type Search = { customer?: string; cname?: string; cphone?: string; caddr?: string };

// R9 · Vista "por día" de rutas (extraída de la página para respetar el límite de 75 líneas). Lógica intacta.
export function RouteDayView({ m, emps, vehicles, search, canEdit, tenantId, editing, setEditing, viewing, setViewing }: {
  m: M; emps: Emp[]; vehicles: Vehicle[]; search: Search; canEdit: boolean; tenantId: string;
  editing: string | null; setEditing: (v: string | null) => void; viewing: string | null; setViewing: (v: string | null) => void;
}) {
  const prefillStops: EditableStop[] | undefined = search.customer ? [{ clientName: search.cname ?? "", address: search.caddr ?? "", city: "", serviceType: "", scheduledTime: "", estimatedAmount: 0, notes: "", phone: search.cphone ?? "", customerId: search.customer, salesOrderId: null }] : undefined;
  useEffect(() => { if (search.customer) setEditing("new"); }, [search.customer]);
  async function submit(d: RouteFormData, stops: EditableStop[]) {
    const editId = editing && editing !== "new" ? editing : null;
    const r = editId ? await m.update(editId, d) : await m.create(d, stops);
    if (r.ok && editId) await m.syncStops(editId, stops, m.stops);
    window.alert(r.ok ? "Guardado exitoso" : r.error); if (r.ok) setEditing(null);
  }
  // Al completar una parada capturamos la posición del dispositivo (verificación real de visita, sin geocoding).
  const cap = (id: string) => { if (typeof navigator !== "undefined" && navigator.geolocation) navigator.geolocation.getCurrentPosition((p) => void m.updateStop(id, { lat: p.coords.latitude, lng: p.coords.longitude }), () => undefined, { enableHighAccuracy: true, timeout: 10000 }); };
  const warn = (r: { ok: boolean; error?: string }) => { if (!r.ok) window.alert(r.error); };
  const cur = m.routes.find((r) => r.id === editing);
  const initial = cur ? { routeDate: cur.routeDate, assignedTo: cur.assignedTo, notes: cur.notes ?? "", assetId: cur.assetId ?? "" } : undefined;
  const viewRoute = m.routes.find((r) => r.id === viewing);
  return (
    <>
      {editing !== null && <RouteForm key={editing === "new" ? (search.customer ?? "new") : editing} employees={emps} vehicles={vehicles} initial={initial}
        initialStops={editing !== "new" ? m.stops : undefined} prefillStops={editing === "new" ? prefillStops : undefined} onSubmit={submit} onCancel={() => setEditing(null)} />}
      <RouteTable rows={m.routes} employees={emps} onView={(id) => { setViewing(id); m.setActive(id); }}
        onEdit={canEdit ? (id) => { setEditing(id); m.setActive(id); } : undefined} onVoid={m.voidRow} onDeleteForever={m.remove} />
      {viewRoute && <RouteDetail route={viewRoute} stops={m.stops} employees={emps} tenantId={tenantId} onClose={() => setViewing(null)}
        onPay={(id, p) => { cap(id); void m.recordPayment(id, p).then(warn); }} onNotAttended={(id, reason) => void m.setNotAttended(id, reason).then(warn)}
        onEvidence={(id, ph, paths) => void m.saveStopEvidence(id, ph, paths).then(warn)} onMarkDone={(id) => { cap(id); void m.completeStop(id).then(warn); }} />}
    </>
  );
}
