import { supabase } from "@shared/lib/supabase";
import type { PkgFull } from "@forense/presentation/ForensePackageView";
import type { BsGroups, OpenItem } from "@forense/domain/bs-reconciliation";

export type ShareTenant = {
  display_name: string | null; legal_name: string | null; contact_phone: string | null;
  primary_color: string; accent_color: string; logo_url: string | null;
};
// Estado por tenant de los 6 docs Capa 6 (scope 'full'); los templates viven en dominio. Lo arma el builder puro.
export type Capa6Payload = {
  bs?: (BsGroups & { error?: string }) | null; oi?: { items?: OpenItem[]; open_total?: number } | null;
  close?: { items?: { task_code: string; status: string }[] } | null;
  pbc?: { items?: { item_code: string; status: string }[] } | null;
  seg?: { items?: { function_code: string; person_id: string | null; person_name: string | null }[] } | null;
  ic?: { has_row?: boolean; dual_auth_threshold?: number; petty_cash_limit?: number } | null;
  pm?: { accounting_basis?: string; costing_method?: string; weekly_hours_limit?: number; overtime_multiplier?: number; framework?: string } | null;
};
export type AuditShareResp = {
  status: string; scope?: string; period?: string | null;
  tenant?: ShareTenant; pkg?: PkgFull | null; capa6?: Capa6Payload | null;
};

// FF-12b1 · Lectura pública (anon) del enlace de auditor externo. El server lee la IP del header x-forwarded-for
// (el browser manda null) y registra el acceso; aquí solo se pasa el token. La vista honra el status fail-safe.
export async function openAuditShare(token: string): Promise<AuditShareResp> {
  const { data } = await supabase.rpc("forense_share_open", { p_token: token });
  return (data as AuditShareResp | null) ?? { status: "error" };
}
