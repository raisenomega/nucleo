import { supabase } from "@shared/lib/supabase";
import type { WeeklySchedule } from "@shared/directorio/directorio-agenda";
import { RESERVE_TYPES, type ProService, type ReserveType } from "@shared/directorio/directorio-services";
import type { BusyRange } from "@shared/directorio/booking-slots";

// DIR-R37d · Reserva directa (Calendly) del tenant en la agenda del pro: config pública + free/busy + book.
export interface BookingConfig { timezone: string; bufferMinutes: number; weeklySchedule: WeeklySchedule; services: ProService[]; }
type Row = Record<string, unknown>;

const mapSvc = (r: Row): ProService => ({
  id: String(r.id ?? ""), name: String(r.name ?? ""), durationMinutes: Number(r.duration_minutes ?? 30),
  reserveType: (RESERVE_TYPES as readonly string[]).includes(String(r.reserve_type)) ? (r.reserve_type as ReserveType) : "none",
  reservePrice: r.reserve_price != null ? Number(r.reserve_price) : null,
});

export async function getBookingConfig(slug: string): Promise<BookingConfig | null> {
  const { data } = await supabase.rpc("_public_pro_booking", { _slug: slug });
  const r = Array.isArray(data) ? (data[0] as Row | undefined) : null;
  if (!r) return null;
  const svc = Array.isArray(r.services) ? (r.services as Row[]) : [];
  return {
    timezone: String(r.timezone ?? "America/Puerto_Rico"),
    bufferMinutes: Number(r.buffer_minutes ?? 15),
    weeklySchedule: (r.weekly_schedule as WeeklySchedule | undefined) ?? {},
    services: svc.map(mapSvc),
  };
}
export async function getBusy(slug: string, fromIso: string, toIso: string): Promise<BusyRange[]> {
  const { data } = await supabase.rpc("_public_pro_busy", { _slug: slug, _from: fromIso, _to: toIso });
  return Array.isArray(data) ? (data as Row[]).map((r) => ({ startsAt: String(r.starts_at ?? ""), endsAt: String(r.ends_at ?? "") })) : [];
}
export async function bookAppointment(slug: string, serviceId: string, startsAt: string, name: string, phone: string, email: string, notes: string, meetingLink: string): Promise<string | null> {
  const { data, error } = await supabase.rpc("book_appointment", {
    _slug: slug, _service_id: serviceId, _starts_at: startsAt, _client_name: name, _client_phone: phone, _client_email: email, _notes: notes, _meeting_link: meetingLink,
  });
  return error ? error.message : data === "ok" ? null : String(data);
}
