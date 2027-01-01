import { supabase } from "@shared/lib/supabase";

// DIR-R37c · Citas del pro: CRUD propio por auth.uid() con chequeo de conflicto/bloqueo server-side
// (pro_save_appointment valida contra pro_blocked_periods y otras citas). Calca appointments del tenant.
export const APPOINTMENT_STATUSES = ["agendada", "confirmada", "completada", "cancelada", "no_show"] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];
// DIR-R37i · bookedBy distingue quién creó la cita: 'client' (reservada por el tenant/cliente, el pro la ve sellada) vs 'pro'.
export type BookedBy = "pro" | "client";
export interface ProAppointment {
  readonly id: string; readonly serviceId: string | null; readonly title: string;
  readonly clientName: string; readonly clientPhone: string; readonly clientEmail: string;
  readonly startsAt: string; readonly endsAt: string; readonly status: AppointmentStatus;
  readonly notes: string; readonly meetingLink: string; readonly serviceName: string | null;
  readonly bookedBy: BookedBy;
}
export interface ProAppointmentInput {
  serviceId: string | null; title: string; clientName: string; clientPhone: string; clientEmail: string;
  startsAt: string; endsAt: string; status: AppointmentStatus; notes: string; meetingLink: string;
}
type Row = Record<string, unknown>;

const map = (r: Row): ProAppointment => ({
  id: String(r.id ?? ""), serviceId: r.service_id ? String(r.service_id) : null, title: String(r.title ?? ""),
  clientName: String(r.client_name ?? ""), clientPhone: String(r.client_phone ?? ""), clientEmail: String(r.client_email ?? ""),
  startsAt: String(r.starts_at ?? ""), endsAt: String(r.ends_at ?? ""),
  status: (APPOINTMENT_STATUSES as readonly string[]).includes(String(r.status)) ? (r.status as AppointmentStatus) : "agendada",
  notes: String(r.notes ?? ""), meetingLink: String(r.meeting_link ?? ""), serviceName: r.service_name ? String(r.service_name) : null,
  bookedBy: r.booked_by === "client" ? "client" : "pro",
});

export async function listMyAppointments(): Promise<ProAppointment[]> {
  const { data } = await supabase.rpc("pro_list_my_appointments");
  return Array.isArray(data) ? (data as Row[]).map(map) : [];
}
export async function saveAppointment(id: string | null, i: ProAppointmentInput): Promise<string | null> {
  const { data, error } = await supabase.rpc("pro_save_appointment", {
    _id: id, _service_id: i.serviceId, _title: i.title, _client_name: i.clientName,
    _client_phone: i.clientPhone, _client_email: i.clientEmail, _starts_at: i.startsAt,
    _ends_at: i.endsAt, _status: i.status, _notes: i.notes, _meeting_link: i.meetingLink,
  });
  return error ? error.message : data === "ok" ? null : String(data);
}
export async function deleteAppointment(id: string): Promise<string | null> {
  const { data, error } = await supabase.rpc("pro_delete_appointment", { _id: id });
  return error ? error.message : data === "ok" ? null : String(data);
}
// DIR-D-Pay-1 · Cita reservada por el cliente: el pro solo acepta/actualiza estado + nota (no toca lo demás).
export async function acceptAppointment(id: string, status: AppointmentStatus, notes: string): Promise<string | null> {
  const { data, error } = await supabase.rpc("pro_accept_appointment", { _id: id, _status: status, _notes: notes });
  return error ? error.message : data === "ok" ? null : String(data);
}
