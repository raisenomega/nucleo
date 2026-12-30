import { supabase } from "@shared/lib/supabase";

// DIR-R19 · Disponibilidad del pro: estado + nota + franjas horarias (lista para cablear con la pieza Agenda).
export interface ProAvailability { readonly status: string; readonly note: string; readonly hours: readonly string[]; }

export async function getMyAvailability(): Promise<ProAvailability | null> {
  const { data } = await supabase.rpc("get_my_availability");
  const r = Array.isArray(data) ? (data[0] as Record<string, unknown> | undefined) : null;
  if (!r) return null;
  return {
    status: String(r.status ?? ""), note: String(r.note ?? ""),
    hours: Array.isArray(r.hours) ? (r.hours as string[]) : [],
  };
}

export async function setMyAvailability(a: ProAvailability): Promise<string | null> {
  const { data, error } = await supabase.rpc("set_my_availability", {
    _status: a.status || null, _note: a.note || null, _hours: a.hours,
  });
  if (error) return error.message;
  return data === "ok" ? null : typeof data === "string" ? data : "error";
}
