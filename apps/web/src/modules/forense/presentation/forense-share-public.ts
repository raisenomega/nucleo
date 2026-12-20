import { supabase } from "@shared/lib/supabase";
import type { PkgFull } from "@forense/presentation/ForensePackageView";

export type ShareTenant = {
  display_name: string | null; legal_name: string | null; contact_phone: string | null;
  primary_color: string; accent_color: string; logo_url: string | null;
};
export type AuditShareResp = {
  status: string; scope?: string; period?: string | null;
  tenant?: ShareTenant; pkg?: PkgFull | null;
};

// FF-12b1 · Lectura pública (anon) del enlace de auditor externo. El server lee la IP del header x-forwarded-for
// (el browser manda null) y registra el acceso; aquí solo se pasa el token. La vista honra el status fail-safe.
export async function openAuditShare(token: string): Promise<AuditShareResp> {
  const { data } = await supabase.rpc("forense_share_open", { p_token: token });
  return (data as AuditShareResp | null) ?? { status: "error" };
}
