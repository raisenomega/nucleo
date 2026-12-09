import { supabase } from "@shared/lib/supabase";
import { fetchPassage } from "@shared/biblia/biblia-api";
import { versiculoDelDia } from "@shared/biblia/biblia-versiculos-dia";
import { defaultVersion } from "@shared/biblia/biblia-versiones";

export type MensajeDia = { reference: string; text: string; custom: boolean };

export function todayLocal(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Resuelve el mensaje del día: si el CEO/COO escribió uno para el tenant hoy, ese (custom); si no, el versículo
// automático del día en el idioma de la app. Fuente única para el banner y la pestaña Devocional.
export async function fetchMensajeDelDia(locale: string): Promise<MensajeDia> {
  const { data } = await supabase.from("biblia_mensaje_dia").select("texto,cita").eq("fecha", todayLocal()).maybeSingle();
  const m = data as { texto: string; cita: string | null } | null;
  if (m?.texto?.trim()) return { reference: m.cita?.trim() ?? "", text: m.texto.trim(), custom: true };
  const p = await fetchPassage(versiculoDelDia(locale), defaultVersion(locale));
  return { reference: p.reference, text: p.verses.map((v) => v.text).join(" "), custom: false };
}
