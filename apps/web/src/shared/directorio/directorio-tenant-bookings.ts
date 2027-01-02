import { supabase } from "@shared/lib/supabase";
import { APPOINTMENT_STATUSES, type AppointmentStatus } from "@shared/directorio/directorio-appointments";
import { RESERVE_TYPES, type ReserveType } from "@shared/directorio/directorio-services";

// DIR-R37j · Citas que el tenant reservó en la agenda de un pro (selladas, solo "Unirse"; el pro siempre inicia).
export interface TenantBooking {
  readonly id: string; readonly proName: string; readonly proSlug: string; readonly proAvatar: string;
  readonly serviceName: string | null; readonly startsAt: string; readonly endsAt: string;
  readonly status: AppointmentStatus; readonly meetingLink: string; readonly proNote: string;
  readonly reserveType: ReserveType; readonly reservePrice: number | null;
}
type Row = Record<string, unknown>;

const map = (r: Row): TenantBooking => ({
  id: String(r.id ?? ""), proName: String(r.pro_name ?? ""), proSlug: String(r.pro_slug ?? ""),
  proAvatar: String(r.pro_avatar ?? ""),
  serviceName: r.service_name ? String(r.service_name) : null,
  startsAt: String(r.starts_at ?? ""), endsAt: String(r.ends_at ?? ""),
  status: (APPOINTMENT_STATUSES as readonly string[]).includes(String(r.status)) ? (r.status as AppointmentStatus) : "agendada",
  meetingLink: String(r.meeting_link ?? ""), proNote: String(r.notes ?? ""),
  reserveType: (RESERVE_TYPES as readonly string[]).includes(String(r.reserve_type)) ? (r.reserve_type as ReserveType) : "none",
  reservePrice: r.reserve_price != null ? Number(r.reserve_price) : null,
});

export async function listMyBookings(): Promise<TenantBooking[]> {
  const { data } = await supabase.rpc("my_directorio_bookings");
  return Array.isArray(data) ? (data as Row[]).map(map) : [];
}

export async function cancelBooking(id: string): Promise<string | null> {
  const { data, error } = await supabase.rpc("tenant_cancel_booking", { _id: id });
  return error ? error.message : data === "ok" ? null : String(data);
}

export async function rescheduleBooking(id: string, startsAt: string): Promise<string | null> {
  const { data, error } = await supabase.rpc("tenant_reschedule_booking", { _id: id, _starts_at: startsAt });
  return error ? error.message : data === "ok" ? null : String(data);
}
