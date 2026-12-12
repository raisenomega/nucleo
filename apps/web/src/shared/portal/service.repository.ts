import { supabase } from "@shared/lib/supabase";
import type { CustomerService, CustomerAppointment } from "@shared/portal/service.types";

type Row = Record<string, unknown>;
const arr = (v: unknown): string[] => (Array.isArray(v) ? (v as string[]) : []);
const toService = (r: Row): CustomerService => ({ id: r.id as string, serviceType: (r.service_type as string) ?? "", status: (r.status as string) ?? "", completedAt: (r.completed_at as string) ?? null, scheduledTime: (r.scheduled_time as string) ?? "", amount: (r.amount as number) ?? null, pendingCollection: (r.pending_collection as boolean) ?? false, paymentMethod: (r.payment_method as string) ?? null, vehicle: (r.vehicle as string) ?? null, notes: (r.notes as string) ?? "", address: (r.address as string) ?? "", evidenceBefore: arr(r.evidence_before), evidenceAfter: arr(r.evidence_after), paidViaStripe: (r.paid_via_stripe as boolean) ?? false });
const toAppt = (r: Row): CustomerAppointment => ({ id: r.id as string, title: (r.title as string) ?? "", startsAt: (r.starts_at as string) ?? "", endsAt: (r.ends_at as string) ?? "", status: (r.status as string) ?? "", meetingLink: (r.meeting_link as string) ?? "" });

// Servicios vía RPC definer `customer_service_tickets` (auto-scoped por teléfono): enriquece método de
// pago (categoría), vehículo (asset de la ruta) y estado de cobro sin abrir tablas de staff al cliente.
// appointments por email del lead. Solo devuelven lo del cliente.
export async function listServices(_tenantId: string): Promise<CustomerService[]> {
  const { data } = await supabase.rpc("customer_service_tickets");
  return ((data as Row[] | null) ?? []).map(toService);
}
export async function listAppointments(tenantId: string): Promise<CustomerAppointment[]> {
  const { data } = await supabase.from("appointments").select("id, title, starts_at, ends_at, status, meeting_link").eq("tenant_id", tenantId).order("starts_at", { ascending: false });
  return ((data as Row[] | null) ?? []).map(toAppt);
}
async function apptAct(fn: string, args: object): Promise<boolean> {
  const { data, error } = await supabase.rpc(fn, args);
  return !error && (data as { status?: string } | null)?.status === "ok";
}
export const rescheduleAppointment = (id: string, starts: string, ends: string) => apptAct("customer_reschedule_appointment", { _id: id, _starts: starts, _ends: ends });
export const cancelAppointment = (id: string) => apptAct("customer_cancel_appointment", { _id: id });
