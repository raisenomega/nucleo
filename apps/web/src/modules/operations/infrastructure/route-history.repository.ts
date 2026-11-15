import { supabase } from "@shared/lib/supabase";

// R9 · Historial de ruta: paradas (todas las fechas) + fecha/empleado de la ruta, para la vista 360.
export interface HistoryStop {
  id: string; routeId: string; routeDate: string; assignedTo: string;
  clientName: string; customerId: string | null; serviceType: string; status: string;
  actualAmount: number | null; amountReceived: number | null; changeAmount: number | null;
  completedAt: string | null; address: string; city: string; phone: string; notes: string;
  paymentMethodId: string | null; evidenceBefore: string[]; evidenceAfter: string[];
}
type Row = Record<string, unknown>;
const s = (v: unknown) => (v as string | null) ?? "";
const nn = (v: unknown) => (v == null ? null : Number(v));
const arr = (v: unknown) => (Array.isArray(v) ? (v as string[]) : []);

export async function fetchRouteHistory(): Promise<HistoryStop[]> {
  const { data } = await supabase.from("route_stops")
    .select("id, route_id, client_name, customer_id, service_type, status, actual_amount, amount_received, change_amount, completed_at, address, city, phone, notes, payment_method_id, evidence_before, evidence_after, route:service_routes!route_stops_route_id_fkey(route_date, assigned_to)")
    .is("deleted_at", null)
    .order("completed_at", { ascending: false, nullsFirst: false });
  return ((data as Row[] | null) ?? []).map((r) => {
    const rt = (r.route as Row | null) ?? {};
    return {
      id: r.id as string, routeId: s(r.route_id), routeDate: s(rt.route_date), assignedTo: s(rt.assigned_to),
      clientName: s(r.client_name), customerId: (r.customer_id as string | null) ?? null, serviceType: s(r.service_type),
      status: s(r.status), actualAmount: nn(r.actual_amount), amountReceived: nn(r.amount_received), changeAmount: nn(r.change_amount),
      completedAt: (r.completed_at as string | null) ?? null, address: s(r.address), city: s(r.city), phone: s(r.phone), notes: s(r.notes),
      paymentMethodId: (r.payment_method_id as string | null) ?? null, evidenceBefore: arr(r.evidence_before), evidenceAfter: arr(r.evidence_after),
    };
  });
}
