import { supabase } from "@shared/lib/supabase";

// DIR-R20 · Tarifa por hora estructurada del pro (min/max numéricos; el display libre sigue en rate_display).
export interface ProRate { readonly min: number | null; readonly max: number | null; }

const toNum = (v: unknown): number | null =>
  typeof v === "number" ? v : typeof v === "string" && v !== "" ? Number(v) : null;

export async function getMyRate(): Promise<ProRate | null> {
  const { data } = await supabase.rpc("get_my_rate");
  const r = Array.isArray(data) ? (data[0] as { rate_min?: unknown; rate_max?: unknown } | undefined) : null;
  if (!r) return null;
  return { min: toNum(r.rate_min), max: toNum(r.rate_max) };
}

export async function setMyRate(r: ProRate): Promise<string | null> {
  const { data, error } = await supabase.rpc("set_my_rate", { _min: r.min, _max: r.max });
  if (error) return error.message;
  return data === "ok" ? null : typeof data === "string" ? data : "error";
}
