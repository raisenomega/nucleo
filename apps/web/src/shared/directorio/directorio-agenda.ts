import { supabase } from "@shared/lib/supabase";

// DIR-R37a · Config de agenda del pro: disponibilidad (horario semanal) + bloqueos. RPCs definer (auth.uid()).
export const DAY_KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
export type DayKey = (typeof DAY_KEYS)[number];
export interface TimeRange { from: string; to: string; }
export type WeeklySchedule = Partial<Record<DayKey, TimeRange[]>>;
export interface ProAgendaSettings { timezone: string; bufferMinutes: number; weeklySchedule: WeeklySchedule; }
export interface ProBlock {
  readonly id: string; readonly startsAt: string; readonly endsAt: string; readonly reason: string; readonly isFullDay: boolean;
}
type Row = Record<string, unknown>;

export async function getAgendaSettings(): Promise<ProAgendaSettings> {
  const { data } = await supabase.rpc("pro_get_agenda_settings");
  const r = Array.isArray(data) ? (data[0] as Row | undefined) : null;
  return {
    timezone: String(r?.timezone ?? "America/Puerto_Rico"),
    bufferMinutes: typeof r?.buffer_minutes === "number" ? r.buffer_minutes : Number(r?.buffer_minutes ?? 15),
    weeklySchedule: (r?.weekly_schedule as WeeklySchedule | undefined) ?? {},
  };
}
export async function setAgendaSettings(s: ProAgendaSettings): Promise<string | null> {
  const { data, error } = await supabase.rpc("pro_set_agenda_settings", {
    _timezone: s.timezone, _buffer_minutes: s.bufferMinutes, _weekly_schedule: s.weeklySchedule,
  });
  return error ? error.message : data === "ok" ? null : String(data);
}
export async function listBlocks(): Promise<ProBlock[]> {
  const { data } = await supabase.rpc("pro_list_blocked_periods");
  return Array.isArray(data) ? (data as Row[]).map((r) => ({
    id: String(r.id ?? ""), startsAt: String(r.starts_at ?? ""), endsAt: String(r.ends_at ?? ""),
    reason: String(r.reason ?? ""), isFullDay: r.is_full_day === true,
  })) : [];
}
export async function addBlock(startsAt: string, endsAt: string, reason: string, isFullDay: boolean): Promise<string | null> {
  const { data, error } = await supabase.rpc("pro_add_blocked_period", {
    _starts_at: startsAt, _ends_at: endsAt, _reason: reason, _is_full_day: isFullDay,
  });
  return error ? error.message : data === "ok" ? null : String(data);
}
export async function deleteBlock(id: string): Promise<string | null> {
  const { data, error } = await supabase.rpc("pro_delete_blocked_period", { _id: id });
  return error ? error.message : data === "ok" ? null : String(data);
}
