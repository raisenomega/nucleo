import { supabase } from "@shared/lib/supabase";

// Flag global "Modo autónomo (Sophia)". true = Sophia atiende · false = equipo humano (default fail-safe).
export async function getAutonomous(): Promise<boolean> {
  const { data, error } = await supabase.rpc("support_autonomous_get");
  if (error) return false;
  return Boolean(data);
}

export async function setAutonomous(on: boolean): Promise<boolean> {
  const { error } = await supabase.rpc("support_autonomous_set", { p_on: on });
  return !error;
}
