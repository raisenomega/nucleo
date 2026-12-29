// DIR-R13 · WhatsApp del profesional: el pro lo edita (público/privado) y el perfil lo expone sólo si es público.
import { supabase } from "@shared/lib/supabase";

export interface MyWhatsapp { whatsapp: string; isPublic: boolean; }

export async function getMyWhatsapp(): Promise<MyWhatsapp> {
  const { data } = await supabase.rpc("get_my_whatsapp");
  const r = Array.isArray(data) ? (data[0] as Record<string, unknown> | undefined) : null;
  return { whatsapp: String(r?.whatsapp ?? ""), isPublic: r?.whatsapp_public === true };
}

export async function setMyWhatsapp(whatsapp: string, isPublic: boolean): Promise<string | null> {
  const { data, error } = await supabase.rpc("set_my_whatsapp", { _whatsapp: whatsapp, _public: isPublic });
  if (error) return error.message;
  return data === "ok" ? null : (data as string);
}

// Público (anon): devuelve el número sólo si el pro lo marcó público; null en otro caso.
export async function getPublicWhatsapp(slug: string): Promise<string | null> {
  const { data, error } = await supabase.rpc("_public_professional_whatsapp", { _slug: slug });
  if (error) return null;
  return (data as string | null) ?? null;
}
