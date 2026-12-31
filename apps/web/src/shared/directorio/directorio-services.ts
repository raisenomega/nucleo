import { supabase } from "@shared/lib/supabase";

// DIR-R37b · Servicios reservables del pro: nombre + duración + tipo de reserva + precio (solo depósito).
// CRUD propio por auth.uid() (RPCs definer). Calca el patrón del tenant (tenant_landing_services reservables).
export const RESERVE_TYPES = ["none", "free", "deposit", "full"] as const;
export type ReserveType = (typeof RESERVE_TYPES)[number];
export interface ProService {
  readonly id: string; readonly name: string; readonly durationMinutes: number;
  readonly reserveType: ReserveType; readonly reservePrice: number | null;
}
type Row = Record<string, unknown>;

const map = (r: Row): ProService => ({
  id: String(r.id ?? ""), name: String(r.name ?? ""),
  durationMinutes: Number(r.duration_minutes ?? 30),
  reserveType: (RESERVE_TYPES as readonly string[]).includes(String(r.reserve_type)) ? (r.reserve_type as ReserveType) : "none",
  reservePrice: r.reserve_price != null ? Number(r.reserve_price) : null,
});

export async function listMyServices(): Promise<ProService[]> {
  const { data } = await supabase.rpc("pro_list_my_services");
  return Array.isArray(data) ? (data as Row[]).map(map) : [];
}
export async function addMyService(name: string, durationMinutes: number, reserveType: ReserveType, reservePrice: number | null): Promise<string | null> {
  const { error } = await supabase.rpc("pro_add_service", {
    _name: name, _duration_minutes: durationMinutes, _reserve_type: reserveType, _reserve_price: reservePrice,
  });
  return error ? error.message : null;
}
export async function updateMyService(id: string, durationMinutes: number, reserveType: ReserveType, reservePrice: number | null): Promise<string | null> {
  const { error } = await supabase.rpc("pro_update_service", {
    _id: id, _duration_minutes: durationMinutes, _reserve_type: reserveType, _reserve_price: reservePrice,
  });
  return error ? error.message : null;
}
export async function deleteMyService(id: string): Promise<string | null> {
  const { error } = await supabase.rpc("pro_delete_service", { _id: id });
  return error ? error.message : null;
}
